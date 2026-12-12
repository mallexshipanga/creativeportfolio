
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
            if (event.target.closest("a, button, .project-item")) {
                cursor.classList.add("active");
            } else {
                cursor.classList.remove("active");
            }
        });
    }

    if (!reducedMotion) {
        const particleCanvas = document.createElement("canvas");
        particleCanvas.id = "particle-background";
        document.body.prepend(particleCanvas);

        const context = particleCanvas.getContext("2d");
        const particles = [];

        let width = window.innerWidth;
        let height = window.innerHeight;

        const particleCount = Math.min(
            65,
            Math.floor((width * height) / 18000)
        );

        let pointerX = -1000;
        let pointerY = -1000;

        function resizeParticles() {
            width = window.innerWidth;
            height = window.innerHeight;

            const pixelRatio = Math.min(
                window.devicePixelRatio || 1,
                2
            );

            particleCanvas.width = width * pixelRatio;
            particleCanvas.height = height * pixelRatio;

            particleCanvas.style.width = width + "px";
            particleCanvas.style.height = height + "px";

            context.setTransform(
                pixelRatio,
                0,
                0,
                pixelRatio,
                0,
                0
            );
        }

        resizeParticles();

        window.addEventListener("resize", resizeParticles);

        window.addEventListener("mousemove", event => {
            pointerX = event.clientX;
            pointerY = event.clientY;
        });

        for (let i = 0; i < particleCount; i++) {
            particles.push({
                x: Math.random() * width,
                y: Math.random() * height,
                vx: (Math.random() - 0.5) * 0.5,
                vy: (Math.random() - 0.5) * 0.5,
                radius: Math.random() * 1.8 + 0.5
            });
        }

        function animateParticles() {
            context.clearRect(0, 0, width, height);

            for (let i = 0; i < particles.length; i++) {
                const particle = particles[i];

                particle.x += particle.vx;
                particle.y += particle.vy;

                if (particle.x < 0 || particle.x > width) {
                    particle.vx *= -1;
                }

                if (particle.y < 0 || particle.y > height) {
                    particle.vy *= -1;
                }

                const dx = pointerX - particle.x;
                const dy = pointerY - particle.y;
                const distance = Math.sqrt(dx * dx + dy * dy);

                if (distance < 120 && distance > 0) {
                    particle.x -= dx / distance * 0.5;
                    particle.y -= dy / distance * 0.5;
                }

                context.beginPath();
                context.arc(
                    particle.x,
                    particle.y,
                    particle.radius,
                    0,
                    Math.PI * 2
                );

                context.fillStyle = "rgba(0, 0, 0, 0.35)";
                context.fill();

                for (let j = i + 1; j < particles.length; j++) {
                    const other = particles[j];

                    const lineX = particle.x - other.x;
                    const lineY = particle.y - other.y;
                    const lineDistance = Math.sqrt(
                        lineX * lineX + lineY * lineY
                    );

                    if (lineDistance < 110) {
                        context.beginPath();
                        context.moveTo(particle.x, particle.y);
                        context.lineTo(other.x, other.y);

                        context.strokeStyle =
                            `rgba(0, 0, 0, ${0.12 * (1 - lineDistance / 110)})`;

                        context.lineWidth = 0.6;
                        context.stroke();
                    }
                }
            }

            requestAnimationFrame(animateParticles);
        }

        animateParticles();
    }

    const revealElements = document.querySelectorAll(
        ".card, .project-item, .profile-picture, section h2"
    );

    revealElements.forEach(element => {
        if (element.closest("#projects")) return;
        element.classList.add("reveal");
    });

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
        if (!element.closest("#projects")) {
            revealObserver.observe(element);
        }
    });

    const heroHeading = document.querySelector(".hero h1");

    if (heroHeading && finePointer && !reducedMotion) {
        heroHeading.addEventListener("mousemove", event => {
            const rect = heroHeading.getBoundingClientRect();

            const x = (event.clientX - rect.left) / rect.width - 0.5;
            const y = (event.clientY - rect.top) / rect.height - 0.5;

            heroHeading.style.transform =
                `perspective(700px) rotateX(${-y * 8}deg) rotateY(${x * 8}deg)`;
        });

        heroHeading.addEventListener("mouseleave", () => {
            heroHeading.style.transform = "";
        });
    }

    if (finePointer && !reducedMotion) {
        document.addEventListener("mousemove", event => {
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
                `${(x - 0.5) * 12}deg`
            );

            card.style.setProperty(
                "--rotate-x",
                `${(0.5 - y) * 12}deg`
            );
        });

        document.addEventListener("mouseout", event => {
            const card = event.target.closest(".project-item");

            if (card && !card.contains(event.relatedTarget)) {
                card.style.setProperty("--rotate-x", "0deg");
                card.style.setProperty("--rotate-y", "0deg");
            }
        });
    }
}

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
            article.className = "project-item reveal";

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

            controls.append(previous, next);
            viewer.append(canvas, controls);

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
                        scale
                    });

                    const pixelRatio = Math.min(
                        window.devicePixelRatio || 1,
                        2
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

                const revealObserver = new IntersectionObserver(entries => {
                    entries.forEach(entry => {
                        if (entry.isIntersecting) {
                            entry.target.classList.add("visible");
                            revealObserver.unobserve(entry.target);
                        }
                    });
                }, {
                    threshold: 0.08
                });

                revealObserver.observe(article);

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
        }

    } catch (error) {
        projectList.textContent =
            "Projects could not be loaded.";

        console.error(error);
    }
}

function startPortfolio() {
    initialiseExperience();
    loadProjects();
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", startPortfolio);
} else {
    startPortfolio();
}

