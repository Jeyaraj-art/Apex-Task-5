/* =========================================================
   CAMPUSPULSE - JAVASCRIPT
   ========================================================= */


/* =========================================================
   ELEMENTS
   ========================================================= */

const body = document.body;

const menuBtn = document.getElementById("menuBtn");
const sidebar = document.getElementById("sidebar");

const themeBtn = document.getElementById("themeBtn");

const notificationBtn =
    document.getElementById("notificationBtn");

const notificationPanel =
    document.getElementById("notificationPanel");

const closeNotifications =
    document.getElementById("closeNotifications");

const navItems =
    document.querySelectorAll(".nav-item");

const sections =
    document.querySelectorAll(".page-section");

const openSectionButtons =
    document.querySelectorAll("[data-open-section]");


/* =========================================================
   SIDEBAR / PAGE NAVIGATION
   ========================================================= */

function showSection(sectionId) {

    sections.forEach(section => {
        section.classList.remove("active-section");
    });

    const selectedSection =
        document.getElementById(sectionId);

    if (selectedSection) {
        selectedSection.classList.add("active-section");
    }

    navItems.forEach(item => {

        item.classList.remove("active");

        if (item.dataset.section === sectionId) {
            item.classList.add("active");
        }

    });

    sidebar.classList.remove("open");

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}


navItems.forEach(item => {

    item.addEventListener("click", () => {

        const section =
            item.dataset.section;

        showSection(section);

    });

});


openSectionButtons.forEach(button => {

    button.addEventListener("click", () => {

        const section =
            button.dataset.openSection;

        showSection(section);

    });

});


/* =========================================================
   MOBILE MENU
   ========================================================= */

menuBtn.addEventListener("click", () => {

    sidebar.classList.toggle("open");

});


document.addEventListener("click", event => {

    if (
        window.innerWidth <= 768 &&
        sidebar.classList.contains("open") &&
        !sidebar.contains(event.target) &&
        !menuBtn.contains(event.target)
    ) {
        sidebar.classList.remove("open");
    }

});


/* =========================================================
   DARK / LIGHT MODE
   ========================================================= */

const savedTheme =
    localStorage.getItem("campuspulse-theme");


if (savedTheme === "dark") {

    body.classList.add("dark");

    themeBtn.textContent = "☀️";

}


themeBtn.addEventListener("click", () => {

    body.classList.toggle("dark");

    const isDark =
        body.classList.contains("dark");

    localStorage.setItem(
        "campuspulse-theme",
        isDark ? "dark" : "light"
    );

    themeBtn.textContent =
        isDark ? "☀️" : "🌙";

});


/* =========================================================
   CURRENT DATE & TIME
   ========================================================= */

const currentDate =
    document.getElementById("currentDate");

const currentTime =
    document.getElementById("currentTime");


function updateDateTime() {

    const now = new Date();

    const dateText =
        now.toLocaleDateString(
            "en-IN",
            {
                weekday: "long",
                day: "numeric",
                month: "short",
                year: "numeric"
            }
        );

    const timeText =
        now.toLocaleTimeString(
            "en-IN",
            {
                hour: "2-digit",
                minute: "2-digit"
            }
        );

    currentDate.textContent =
        dateText;

    currentTime.textContent =
        timeText;

}


updateDateTime();

setInterval(updateDateTime, 1000);


/* =========================================================
   NOTIFICATIONS
   ========================================================= */

notificationBtn.addEventListener("click", event => {

    event.stopPropagation();

    notificationPanel.classList.toggle("show");

});


closeNotifications.addEventListener("click", () => {

    notificationPanel.classList.remove("show");

});


document.addEventListener("click", event => {

    if (
        notificationPanel.classList.contains("show") &&
        !notificationPanel.contains(event.target) &&
        !notificationBtn.contains(event.target)
    ) {

        notificationPanel.classList.remove("show");

    }

});


/* =========================================================
   TASK MANAGEMENT
   ========================================================= */

const addTaskBtn =
    document.getElementById("addTaskBtn");

const taskInputArea =
    document.getElementById("taskInputArea");

const taskInput =
    document.getElementById("taskInput");

const taskPriority =
    document.getElementById("taskPriority");

const saveTaskBtn =
    document.getElementById("saveTaskBtn");

const taskList =
    document.getElementById("taskList");

const taskCount =
    document.getElementById("taskCount");


let tasks =
    JSON.parse(
        localStorage.getItem("campuspulse-tasks")
    ) || [];


function saveTasks() {

    localStorage.setItem(
        "campuspulse-tasks",
        JSON.stringify(tasks)
    );

}


function updateTaskCount() {

    const pendingTasks =
        tasks.filter(task => !task.completed).length;

    taskCount.textContent =
        pendingTasks;

}


function renderTasks(filter = "all") {

    taskList.innerHTML = "";

    let filteredTasks = tasks;

    if (filter === "pending") {

        filteredTasks =
            tasks.filter(task => !task.completed);

    }

    if (filter === "completed") {

        filteredTasks =
            tasks.filter(task => task.completed);

    }


    if (filteredTasks.length === 0) {

        taskList.innerHTML = `
            <div class="empty-task">
                <span>📝</span>
                <h3>No tasks found</h3>
                <p>Add a task to start managing your work.</p>
            </div>
        `;

        updateTaskCount();

        return;
    }


    filteredTasks.forEach(task => {

        const taskElement =
            document.createElement("div");

        taskElement.className =
            "task-item";

        if (task.completed) {
            taskElement.classList.add("completed");
        }


        taskElement.innerHTML = `

            <input
                type="checkbox"
                class="task-check"
                ${task.completed ? "checked" : ""}
                aria-label="Complete task"
            >

            <div class="task-details">

                <strong>${escapeHTML(task.text)}</strong>

                <small>
                    Priority: ${escapeHTML(task.priority)}
                </small>

            </div>

            <button
                class="task-delete"
                aria-label="Delete task"
            >
                ×
            </button>

        `;


        const checkbox =
            taskElement.querySelector(".task-check");

        const deleteButton =
            taskElement.querySelector(".task-delete");


        checkbox.addEventListener("change", () => {

            const targetTask =
                tasks.find(item => item.id === task.id);

            if (targetTask) {

                targetTask.completed =
                    checkbox.checked;

                saveTasks();

                renderTasks(filter);

            }

        });


        deleteButton.addEventListener("click", () => {

            tasks =
                tasks.filter(item => item.id !== task.id);

            saveTasks();

            renderTasks(filter);

        });


        taskList.appendChild(taskElement);

    });


    updateTaskCount();

}


addTaskBtn.addEventListener("click", () => {

    taskInputArea.classList.toggle("show");

    if (taskInputArea.classList.contains("show")) {

        taskInput.focus();

    }

});


saveTaskBtn.addEventListener("click", addTask);


taskInput.addEventListener("keydown", event => {

    if (event.key === "Enter") {

        addTask();

    }

});


function addTask() {

    const text =
        taskInput.value.trim();

    if (!text) {

        alert("Please enter a task.");

        taskInput.focus();

        return;

    }


    const newTask = {

        id: Date.now(),

        text: text,

        priority: taskPriority.value,

        completed: false

    };


    tasks.push(newTask);

    saveTasks();

    taskInput.value = "";

    taskPriority.value = "Normal";

    taskInputArea.classList.remove("show");

    renderTasks();

}


const taskFilters =
    document.querySelectorAll(
        ".task-filters .filter-btn"
    );


taskFilters.forEach(button => {

    button.addEventListener("click", () => {

        taskFilters.forEach(item =>
            item.classList.remove("active")
        );

        button.classList.add("active");

        renderTasks(button.dataset.filter);

    });

});


/* =========================================================
   EVENT SEARCH
   ========================================================= */

const eventSearch =
    document.getElementById("eventSearch");

const eventCards =
    document.querySelectorAll(".event-card");


eventSearch.addEventListener("input", () => {

    const searchTerm =
        eventSearch.value
            .toLowerCase()
            .trim();


    eventCards.forEach(card => {

        const content =
            card.textContent.toLowerCase();

        card.style.display =
            content.includes(searchTerm)
                ? ""
                : "none";

    });

});


/* =========================================================
   RESOURCE SEARCH
   ========================================================= */

const resourceSearch =
    document.getElementById("resourceSearch");

const resourceCards =
    document.querySelectorAll(".resource-card");


resourceSearch.addEventListener("input", () => {

    const searchTerm =
        resourceSearch.value
            .toLowerCase()
            .trim();


    resourceCards.forEach(card => {

        const content =
            card.textContent.toLowerCase();

        card.style.display =
            content.includes(searchTerm)
                ? ""
                : "none";

    });

});


/* =========================================================
   RESOURCE FILTERS
   ========================================================= */

const resourceFilterButtons =
    document.querySelectorAll(
        ".resource-filters .filter-btn"
    );


resourceFilterButtons.forEach(button => {

    button.addEventListener("click", () => {

        resourceFilterButtons.forEach(item =>
            item.classList.remove("active")
        );

        button.classList.add("active");

        const filter =
            button.textContent
                .trim()
                .toLowerCase();


        resourceCards.forEach(card => {

            const category =
                card.textContent.toLowerCase();

            if (
                filter === "all" ||
                category.includes(filter)
            ) {

                card.style.display = "";

            } else {

                card.style.display = "none";

            }

        });

    });

});


/* =========================================================
   REGISTER EVENT BUTTONS
   ========================================================= */

const registerButtons =
    document.querySelectorAll(
        ".event-card .outline-btn"
    );


registerButtons.forEach(button => {

    button.addEventListener("click", () => {

        if (button.textContent === "Registered") {

            return;

        }

        button.textContent =
            "Registered";

        button.style.background =
            "var(--primary)";

        button.style.color =
            "white";

        alert(
            "You have successfully registered for this event!"
        );

    });

});


/* =========================================================
   SCHEDULE FILTERS
   ========================================================= */

const scheduleFilters =
    document.querySelectorAll(
        ".filter-bar .filter-btn"
    );


scheduleFilters.forEach(button => {

    button.addEventListener("click", () => {

        scheduleFilters.forEach(item =>
            item.classList.remove("active")
        );

        button.classList.add("active");

    });

});


/* =========================================================
   ESCAPE HTML
   Prevents user-entered task text from becoming HTML.
   ========================================================= */

function escapeHTML(value) {

    const div =
        document.createElement("div");

    div.textContent = value;

    return div.innerHTML;

}


/* =========================================================
   INITIALIZE APPLICATION
   ========================================================= */

renderTasks();

updateTaskCount();

console.log(
    "CampusPulse initialized successfully."
);