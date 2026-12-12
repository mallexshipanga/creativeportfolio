
let projectsLoading = false;
let projectsLoaded = false;

function initialiseExperience() {
    if (window.experienceInitialised) return;
    window.experienceInitialised = true;

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    const finePointer = window.matchMedia(
        "(hover: hover) and (pointer: fine)"
    ).matches;

    const progress = document.createElement("div");
    progress.className = "scroll-progress";
    document.body.appendChild(progress);

    function updateProgress() {
        const scrollable =
            document.documentElement.scrollHeight - window.innerHeight;

        const percentage = scrollable > 0
            ? (window.scrollY / scrollable) * 100
            : 0;

        progress.style.width = percentage + "%";
    }

    window.addEventListener("scroll", updateProgress, {
        passive: true
    });

    updateProgress();

    if (finePointer && !reducedMotion) {
        const cursor = document.createElement("div");
        cursor.className = "cursor";

        const follower = document.createElement("div");
        follower.className = "cursor-follower";

        document.body.append(cursor, follower);

        let mouseX = window.innerWidth / 2;
        let mouseY = window.innerHeight / 2;
        let followerX = mouseX;
        let followerY = mouseY;

        window.addEventListener("mousemove", event => {
            mouseX = event.clientX;
            mouseY = event.clientY;

            cursor.style.left = mouseX + "px";
            cursor.style.top = mouseY + "px";
        });

        function animateCursor() {
            followerX += (mouseX - followerX) * 0.12;
            followerY += (mouseY - followerY) * 0.12;

            follower.style.left = followerX + "px";
            follower.style.top = followerY + "px";

            requestAnimationFrame(animateCursor);
        }

        animateCursor();

        document.addEventListener("mouseover", event => {
            if (!(event.target instanceof Element)) return;

            cursor.classList.toggle(
                "active",
                Boolean(event.target.closest("a, button, .project-item"))
            );
        });
    }

    const revealElements = document.querySelectorAll(
        ".card, .profile-picture, section h2"
    );

    revealElements.forEach(element => {
        element.classList.add("reveal");
    });

    if (reducedMotion) {
        revealElements.forEach(element => {
            element.classList.add("visible");
        });
    } else {
        const revealObserver = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("visible");
                    revealObserver.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.12
        });

        revealElements.forEach(element => {
            revealObserver.observe(element);
        });
    }

    const heroHeading = document.querySelector(".hero h1");

    if (heroHeading && finePointer && !reducedMotion) {
        heroHeading.addEventListener("mousemove", event => {
            const rect = heroHeading.getBoundingClientRect();

            const x = (event.clientX - rect.left) / rect.width - 0.5;
            const y = (event.clientY - rect.top) / rect.height - 0.5;

            heroHeading.style.transform =
                `perspective(700px) rotateX(${-y * 6}deg) rotateY(${x * 6}deg)`;
        });

        heroHeading.addEventListener("mouseleave", () => {
            heroHeading.style.transform = "";
        });
    }

    document.addEventListener("click", event => {
        if (!(event.target instanceof Element)) return;

        const card = event.target.closest(".project-item");

        if (!card || reducedMotion) return;
        if (card.classList.contains("bounce")) return;

        card.classList.add("bounce");

        card.addEventListener("animationend", () => {
            card.classList.remove("bounce");
        }, {
            once: true
        });
    });

    if (finePointer && !reducedMotion) {
        document.addEventListener("mousemove", event => {
            if (!(event.target instanceof Element)) return;

            const card = event.target.closest(".project-item");

            document.querySelectorAll(".project-item").forEach(item => {
                if (item !== card) {
                    item.style.setProperty("--rotate-x", "0deg");
                    item.style.setProperty("--rotate-y", "0deg");
                }
            });

            if (!card) return;

            const rect = card.getBoundingClientRect();

            const x = (event.clientX - rect.left) / rect.width;
            const y = (event.clientY - rect.top) / rect.height;

            card.style.setProperty(
                "--rotate-y",
                `${(x - 0.5) * 5}deg`
            );

            card.style.setProperty(
                "--rotate-x",
                `${(0.5 - y) * 5}deg`
            );
        });
    }
}

async function loadProjects() {
    if (projectsLoading || projectsLoaded) return;

    const projectList = document.getElementById("project-list");

    if (!projectList) return;

    projectsLoading = true;
    projectList.innerHTML = "";

    try {
        const response = await fetch("projects.json");

        if (!response.ok) {
            throw new Error("Unable to load projects: " + response.status);
        }

        const projects = await response.json();

        if (!Array.isArray(projects)) {
            throw new Error("Projects data must be an array.");
        }

        projects.sort((a, b) =>
            (a.title || "").localeCompare(b.title || "", undefined, {
                sensitivity: "base"
            })
        );

        const addedProjects = new Set();
        const pdfTasks = [];

        if (window.pdfjsLib) {
            pdfjsLib.GlobalWorkerOptions.workerSrc =
                "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
        }

        const reducedMotion = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches;

        const revealObserver = reducedMotion
            ? null
            : new IntersectionObserver(entries => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("visible");
                        revealObserver.unobserve(entry.target);
                    }
                });
            }, {
                threshold: 0.12
            });

        for (const project of projects) {
            if (!project.title || addedProjects.has(project.title)) continue;

            addedProjects.add(project.title);

            const article = document.createElement("article");
            article.className = "project-item reveal";

            const title = document.createElement("h3");
            title.textContent = project.title;
            article.appendChild(title);

            if (project.description) {
                const description = document.createElement("p");
                description.textContent = project.description;
                article.appendChild(description);
            }

            projectList.appendChild(article);

            if (revealObserver) {
                revealObserver.observe(article);
            } else {
                article.classList.add("visible");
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

            controls.append(previous, next);
            viewer.append(canvas, controls);
            article.appendChild(viewer);

            const expandBtn = document.createElement("a");
            expandBtn.href = project.url;
            expandBtn.target = "_blank";
            expandBtn.rel = "noopener";
            expandBtn.className = "slide-button expand-link";
            expandBtn.textContent = "↗";
            expandBtn.title = "Open full PDF";
            controls.append(expandBtn);

            if (!window.pdfjsLib) {
                canvas.style.display = "none";
                article.append("PDF viewer library unavailable.");
                continue;
            }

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
                        scale
                    });

                    const pixelRatio = Math.min(
                        window.devicePixelRatio || 1,
                        1.5
                    );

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
                        viewport,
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
                    canvas.style.display = "block";

                } catch (error) {
                    canvas.style.display = "none";

                    console.error(
                        "Unable to render PDF page:",
                        project.title,
                        error
                    );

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

            let touchStartX = 0;

            canvas.addEventListener("touchstart", e => {
                touchStartX = e.changedTouches[0].screenX;
            }, { passive: true });

            canvas.addEventListener("touchend", e => {
                const diff = touchStartX - e.changedTouches[0].screenX;
                if (Math.abs(diff) > 40 && !rendering) {
                    if (diff > 0 && pdf && currentPage < pdf.numPages) {
                        renderPage(currentPage + 1);
                    } else if (diff < 0 && currentPage > 1) {
                        renderPage(currentPage - 1);
                    }
                }
            }, { passive: true });
            
            const pdfTask = (async () => {
                try {
                    pdf = await pdfjsLib.getDocument({
                        url: project.url
                    }).promise;

                    await renderPage(1);

                } catch (error) {
                    canvas.style.display = "none";
                    previous.disabled = true;
                    next.disabled = true;

                    console.error(
                        "Unable to load PDF:",
                        project.title,
                        error
                    );
                }
            })();

            pdfTasks.push(pdfTask);
        }

        await Promise.all(pdfTasks);

        projectsLoaded = true;

    } catch (error) {
        console.error("Project loading error:", error);

    } finally {
        projectsLoading = false;
    }
}

function startPortfolio() {
    initialiseExperience();
    loadProjects();
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", startPortfolio, {
        once: true
    });
} else {
    startPortfolio();
}

