async function loadProjects() {
    const projectList = document.getElementById("project-list");

    if (!projectList) return;

    projectList.innerHTML = "";

    try {
        const response = await fetch("projects.json");

        if (!response.ok) {
            throw new Error("Unable to load projects.");
        }

        const projects = await response.json();

        projects.sort((a, b) =>
            a.title.localeCompare(b.title, undefined, {
                sensitivity: "base"
            })
        );

        for (const project of projects) {
            const article = document.createElement("article");
            article.className = "project-item";

            const title = document.createElement("h3");
            title.textContent = project.title;
            article.appendChild(title);

            if (project.description) {
                const description = document.createElement("p");
                description.textContent = project.description;
                article.appendChild(description);
            }

            if (!project.url) {
                projectList.appendChild(article);
                continue;
            }

            const viewer = document.createElement("div");
            viewer.className = "project-viewer";

            const canvas = document.createElement("canvas");
            canvas.className = "project-canvas";

            const controls = document.createElement("div");
            controls.className = "slide-controls";

            const previous = document.createElement("button");
            previous.type = "button";
            previous.className = "slide-button";
            previous.textContent = "<";
            previous.disabled = true;

            const next = document.createElement("button");
            next.type = "button";
            next.className = "slide-button";
            next.textContent = ">";
            next.disabled = true;

            controls.appendChild(previous);
            controls.appendChild(next);

            viewer.appendChild(canvas);
            viewer.appendChild(controls);

            article.appendChild(viewer);
            projectList.appendChild(article);

            let pdf = null;
            let currentPage = 1;
            let rendering = false;
            let pendingPage = null;

            async function renderPage(page) {
                if (!pdf) return;

                if (rendering) {
                    pendingPage = page;
                    return;
                }

                rendering = true;
                previous.disabled = true;
                next.disabled = true;

                try {
                    const pdfPage = await pdf.getPage(page);

                    const originalViewport = pdfPage.getViewport({
                        scale: 1
                    });

                    const availableWidth = Math.max(
                        100,
                        viewer.clientWidth - 2
                    );

                    const scale =
                        availableWidth / originalViewport.width;

                    const viewport = pdfPage.getViewport({
                        scale: scale
                    });

                    const pixelRatio = window.devicePixelRatio || 1;
                    const context = canvas.getContext("2d");

                    canvas.width = Math.round(
                        viewport.width * pixelRatio
                    );

                    canvas.height = Math.round(
                        viewport.height * pixelRatio
                    );

                    canvas.style.width = "100%";
                    canvas.style.height = "auto";

                    await pdfPage.render({
                        canvasContext: context,
                        viewport: viewport,
                        transform: [
                            pixelRatio,
                            0,
                            0,
                            pixelRatio,
                            0,
                            0
                        ]
                    }).promise;

                    currentPage = page;

                } catch (error) {
                    canvas.style.display = "none";
                } finally {
                    rendering = false;

                    previous.disabled = currentPage <= 1;
                    next.disabled = !pdf ||
                        currentPage >= pdf.numPages;

                    if (pendingPage !== null) {
                        const nextPage = pendingPage;
                        pendingPage = null;
                        await renderPage(nextPage);
                    }
                }
            }

            previous.addEventListener("click", () => {
                if (currentPage > 1 && !rendering) {
                    renderPage(currentPage - 1);
                }
            });

            next.addEventListener("click", () => {
                if (pdf && currentPage < pdf.numPages && !rendering) {
                    renderPage(currentPage + 1);
                }
            });

            if (!window.pdfjsLib) {
                article.textContent =
                    project.title + " — PDF viewer library unavailable.";
                continue;
            }

            try {
                pdf = await pdfjsLib.getDocument({
                    url: project.url
                }).promise;

                await renderPage(1);

            } catch (error) {
                canvas.style.display = "none";
                previous.disabled = true;
                next.disabled = true;
            }
        }

    } catch (error) {
        projectList.textContent =
            "Projects could not be loaded.";
    }
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", loadProjects);
} else {
    loadProjects();
}


