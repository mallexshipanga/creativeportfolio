const projectList = document.getElementById("project-list");

fetch("projects.json")
    .then(response => {
        if (!response.ok) {
            throw new Error("Unable to load projects.");
        }

        return response.json();
    })
    .then(projects => {
        projects.sort((a, b) =>
            a.title.localeCompare(b.title)
        );

        projectList.innerHTML = "";

        projects.forEach(project => {
            const card = document.createElement("article");
            card.className = "project-card";

            const title = document.createElement("h3");
            title.textContent = project.title;

            const description = document.createElement("p");
            description.textContent = project.description;

            const viewer = document.createElement("iframe");
            viewer.className = "project-viewer";
            viewer.src = project.url;
            viewer.title = project.title + " PDF preview";
            viewer.loading = "lazy";

            card.appendChild(title);
            card.appendChild(description);
            card.appendChild(viewer);

            projectList.appendChild(card);
        });

        if (projects.length === 0) {
            projectList.textContent = "No projects available.";
        }
    })
    .catch(error => {
        projectList.textContent = "Projects could not be loaded.";
        console.error(error);
    });
