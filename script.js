pdfjsLib.GlobalWorkerOptions.workerSrc =
    "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";

async function loadProjects() {
    const projectList = document.getElementById("project-list");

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

        projectList.innerHTML = "";

        if (projects.length === 0) {
            projectList.textContent = "Creative projects will be added here.";
            return;
        }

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

            if (project.url) {
                const viewer = document.createElement("div");
                viewer.className = "project-viewer";

                const canvas = document.createElement("canvas");
                canvas.className = "project-canvas";

                const controls = document.createElement("div");
                controls.className = "slide-controls";

                const previous = document.createElement("button");
                previous.className = "slide-button";
                previous.type = "button";
                previous.textContent = "<";
                previous.disabled = true;

                const pageNumber = document.createElement("span");
                pageNumber.className = "page-number";
                pageNumber.textContent = "Loading...";

                const next = document.createElement("button");
                next.className = "slide-button";
                next.type = "button";
                next.textContent = ">";
                next.disabled = true;

                controls.append(previous, pageNumber, next);
                viewer.append(canvas, controls);
                article.appendChild(viewer);
                projectList.appendChild(article);

                let pdf;
                let currentPage = 1;
                let rendering = false;

                async function renderPage(page) {
                    if (!pdf || rendering) return;

                    rendering = true;

                    try {
                        const pdfPage = await pdf.getPage(page);

                        const baseViewport = pdfPage.getViewport({
                            scale: 1
                        });

                        const availableWidth =
                            viewer.clientWidth - 2;

                        const scale =
                            availableWidth / baseViewport.width;

                        const viewport = pdfPage.getViewport({
                            scale: scale
                        });

                        const pixelRatio =
                            window.devicePixelRatio || 1;

                        const context = canvas.getContext("2d");

                        canvas.width = Math.round(
                            viewport.width * pixelRatio
                        );

                        canvas.height = Math.round(
                            viewport.height * pixelRatio
                        );

                        canvas.style.width =
                            viewport.width + "px";

                        canvas.style.height =
                            viewport.height + "px";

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

                        pageNumber.textContent =
                            currentPage + " / " + pdf.numPages;

                        previous.disabled = currentPage === 1;
                        next.disabled =
                            currentPage === pdf.numPages;

                    } catch (error) {
                        pageNumber.textContent =
                            "Page unavailable";
                    } finally {
                        rendering = false;
                    }
                }

                previous.addEventListener("click", async () => {
                    if (currentPage > 1 && !rendering) {
                        currentPage--;
                        await renderPage(currentPage);
                    }
                });

                next.addEventListener("click", async () => {
                    if (pdf && currentPage < pdf.numPages && !rendering) {
                        currentPage++;
                        await renderPage(currentPage);
                    }
                });

                try {
                    pdf = await pdfjsLib.getDocument(
                        project.url
                    ).promise;

                    await renderPage(currentPage);

                } catch (error) {
                    pageNumber.textContent =
                        "PDF could not be loaded";
                }
            }

            if (!project.url) {
                projectList.appendChild(article);
            }
        }

    } catch (error) {
        projectList.textContent =
            "Projects could not be loaded.";
    }
}

loadProjects();


