let config;
let categories = [];

const el = id => document.getElementById(id);

async function api(endpoint, method = "GET", data = null) {
    const response = await fetch(
        `${config.supabaseUrl}/rest/v1/${endpoint}`,
        {
            method,
            headers: {
                apikey: config.supabasePublishableKey,
                "Content-Type": "application/json",
                Prefer: "return=representation"
            },
            body: data === null ? undefined : JSON.stringify(data)
        }
    );

    if (!response.ok) {
        throw new Error(await response.text());
    }

    const text = await response.text();
    return text ? JSON.parse(text) : null;
}

async function safe(action) {
    try {
        await action();
        el("message").textContent = "";
    } catch (error) {
        el("message").textContent = error.message;
    }
}

function addOption(select, value, label) {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = label;
    select.appendChild(option);
}

async function loadCategories() {
    categories = await api("categories?select=*&order=name.asc");

    const selected = el("filterCategory").value;

    el("taskCategory").replaceChildren();
    el("filterCategory").replaceChildren();

    addOption(el("filterCategory"), "", "All Categories");

    for (const category of categories) {
        addOption(el("taskCategory"), category.id, category.name);
        addOption(el("filterCategory"), category.id, category.name);
    }

    el("filterCategory").value = selected;
}

async function loadTasks() {
    let endpoint = `${config.tableName}?select=*,categories(name)&order=id.desc`;

    const category = el("filterCategory").value;
    const status = el("filterStatus").value;

    if (category) {
        endpoint += `&category_id=eq.${category}`;
    }

    if (status !== "") {
        endpoint += `&completed=eq.${status}`;
    }

    const tasks = await api(endpoint);
    const list = el("taskList");
    list.replaceChildren();

    if (tasks.length === 0) {
        list.textContent = "No tasks found.";
        return;
    }

    for (const task of tasks) {
        const card = document.createElement("article");
        card.className = "task";

        const title = document.createElement("h3");
        title.textContent = task.title;

        const description = document.createElement("p");
        description.textContent = task.description || "";

        const details = document.createElement("p");
        details.textContent =
            `Category: ${task.categories?.name || "Unknown"} | ` +
            `Status: ${task.completed ? "Completed" : "Incomplete"}`;

        const toggle = document.createElement("button");
        toggle.textContent = task.completed
            ? "Mark Incomplete"
            : "Mark Completed";

        toggle.onclick = () => safe(async () => {
            await api(`${config.tableName}?id=eq.${task.id}`, "PATCH", {
                completed: !task.completed
            });
            await loadTasks();
        });

        const edit = document.createElement("button");
        edit.textContent = "Edit";
        edit.onclick = () => editTask(task, card);

        const remove = document.createElement("button");
        remove.textContent = "Delete";
        remove.className = "danger";

        remove.onclick = () => safe(async () => {
            if (!confirm("Delete this task?")) return;
            await api(`${config.tableName}?id=eq.${task.id}`, "DELETE");
            await loadTasks();
        });

        card.append(title, description, details, toggle, edit, remove);
        list.appendChild(card);
    }
}

function editTask(task, card) {
    const title = document.createElement("input");
    title.value = task.title;

    const description = document.createElement("textarea");
    description.value = task.description || "";

    const category = document.createElement("select");

    for (const item of categories) {
        addOption(category, item.id, item.name);
    }

    category.value = task.category_id;

    const save = document.createElement("button");
    save.textContent = "Save Changes";

    save.onclick = () => safe(async () => {
        if (!title.value.trim()) {
            throw new Error("Task title is required.");
        }

        await api(`${config.tableName}?id=eq.${task.id}`, "PATCH", {
            title: title.value.trim(),
            description: description.value.trim(),
            category_id: Number(category.value)
        });

        await loadTasks();
    });

    const cancel = document.createElement("button");
    cancel.textContent = "Cancel";
    cancel.onclick = () => safe(loadTasks);

    card.replaceChildren(title, description, category, save, cancel);
}

el("categoryForm").addEventListener("submit", event => {
    event.preventDefault();

    safe(async () => {
        const name = el("categoryName").value.trim();
        if (!name) return;

        await api("categories", "POST", { name });
        event.target.reset();
        await loadCategories();
        await loadTasks();
    });
});

el("taskForm").addEventListener("submit", event => {
    event.preventDefault();

    safe(async () => {
        const title = el("taskTitle").value.trim();
        if (!title) return;

        await api(config.tableName, "POST", {
            title,
            description: el("taskDescription").value.trim(),
            completed: false,
            category_id: Number(el("taskCategory").value)
        });

        event.target.reset();
        await loadTasks();
    });
});

el("filterCategory").onchange = () => safe(loadTasks);
el("filterStatus").onchange = () => safe(loadTasks);

el("refreshTasks").onclick = () => safe(async () => {
    await loadCategories();
    await loadTasks();
});

async function init() {
    const response = await fetch("config.json");
    if (!response.ok) throw new Error("Cannot load config.json");

    config = await response.json();

    await loadCategories();
    await loadTasks();
}

safe(init);
