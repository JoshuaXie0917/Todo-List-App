// ===============================
// 1. 获取 HTML 页面中的元素
// ===============================

// 获取 Add 按钮
const addBtn = document.querySelector("#addBtn");

// 获取任务输入框
const taskInput = document.querySelector("#taskInput");

// 获取任务列表（ul）
const taskList = document.querySelector("#taskList");

// 获取筛选按钮：全部 / 未完成 / 已完成
const allBtn = document.querySelector("#allBtn");
const activeBtn = document.querySelector("#activeBtn");
const completedBtn = document.querySelector("#completedBtn");
const clearCompletedBtn = document.querySelector("#clearCompletedBtn");
const prioritySelect = document.querySelector("#prioritySelect");
const priorityFilter = document.querySelector("#priorityFilter");

let currentFilter = "all"; // 当前筛选状态，默认为 "all"
let currentPriorityFilter = "all";
// ===============================
// 2. 定义任务数据数组
// ===============================

// tasks 是“数据层”
// 每个任务都是一个对象：
// id        -> 唯一标识
// text      -> 任务文字
// completed -> 是否完成
let tasks = [
    { id: 1, text: "Study", completed: false, priority: "high" },
    { id: 2, text: "Exercise", completed: true, priority: "medium" }
];

// ===============================
// 3. 点击 Add 按钮：添加新任务
// ===============================

addBtn.addEventListener("click", function () {

    // 读取输入框内容，并去掉首尾空格
    const taskText = taskInput.value.trim();

    // 如果输入为空，提醒用户并停止执行
    if (taskText === "") {
        alert("Please enter a task.");
        return;
    }

    // 创建新的任务对象
    const task = {
        id: Date.now(),       // 用时间戳生成唯一 id
        text: taskText,       // 任务内容
        completed: false,
        priority: prioritySelect.value
    };

    // 把新任务加入 tasks 数组（数据层更新）
    tasks.push(task);

    // 把最新 tasks 保存到 localStorage（存储层更新）
    localStorage.setItem("tasks", JSON.stringify(tasks));

    // 重新渲染页面（UI层更新）
    applyFilter();
    updateStats();
    updateClearButton();

    // 清空输入框
    taskInput.value = "";
    taskInput.focus(); // 让输入框重新获得焦点，方便继续输入
});

taskInput.addEventListener("keydown", function (e) {
    if (e.key === "Enter" && taskInput.value.trim() !== "") {
        addBtn.click(); // 模拟点击 Add 按钮
    }
});

priorityFilter.addEventListener("change", function () {
    currentPriorityFilter = priorityFilter.value;
    applyFilter();
});


// ===============================
// 4. 筛选按钮功能
// ===============================

// 点击 All：显示全部任务
allBtn.addEventListener("click", function () {
    currentFilter = "all";
    applyFilter();
});

// 点击 Active：只显示未完成任务
activeBtn.addEventListener("click", function () {
    currentFilter = "active";
    applyFilter();
});

// 点击 Completed：只显示已完成任务
completedBtn.addEventListener("click", function () {
    currentFilter = "completed";
    applyFilter();
});


// ===============================
// 5. 页面加载时：从 localStorage 读取任务
// ===============================

window.addEventListener("load", function () {

    // 从浏览器本地存储中读取 tasks
    const savedTasks = localStorage.getItem("tasks");

    // 如果 localStorage 里有数据，就用它覆盖默认 tasks
    if (savedTasks) {
        tasks = JSON.parse(savedTasks);
    }
    tasks = tasks.map(task => {
        if (!["high", "medium", "low"].includes(task.priority)) {
            task.priority = "low"; // 默认值
        }
        return task;
    });

    // 无论有没有 localStorage 数据，都统一渲染页面
    applyFilter();
    updateStats();
    updateClearButton();
});


// ===============================
// 6. 渲染“单个任务”到页面
// ===============================

function addTaskToPage(task) {

    // 创建一个 li 元素，表示一个任务项
    const li = document.createElement("li");
    li.classList.add(task.priority);

    const textSpan = document.createElement("span");
    textSpan.textContent = task.text; // 加个空格，让 Delete 按钮和文字分开
    li.appendChild(textSpan);

    // 如果这个任务的数据状态是已完成，
    // 页面初始显示时就加上 completed 样式（红线）
    if (task.completed) {
        textSpan.classList.add("completed");
    }

    // 给 li 添加点击事件
    // 点击任务本身时：切换完成状态
    textSpan.addEventListener("click", function () {

        // 修改数据层：完成状态取反
        task.completed = !task.completed;

        localStorage.setItem("tasks", JSON.stringify(tasks));
        applyFilter();
        updateStats();
        updateClearButton();
    });

    // 创建 Delete 按钮
    const deleteBtn = document.createElement("button");
    deleteBtn.textContent = "Delete";

    // 给 Delete 按钮添加点击事件
    deleteBtn.addEventListener("click", function (e) {

        // 阻止事件冒泡
        // 否则点击 Delete 时，也会触发 li 的点击事件
        e.stopPropagation();
        li.style.backgroundColor = "#ffecec"; // 删除时背景变红，做一个视觉效果
        // 删除前，先给任务加 completed 样式，做一个视觉效果
        li.classList.add("removing");

        // 延迟 1 秒再删除
        setTimeout(function () {

            // 从页面中删除这个 li
            li.remove();

            // 从 tasks 数组中删除这个任务
            // 这里必须按 id 删除，因为 text 可能重复
            tasks = tasks.filter(t => t.id !== task.id);

            // 更新 localStorage
            localStorage.setItem("tasks", JSON.stringify(tasks));
            // 重新渲染页面
            applyFilter();
            updateStats();
            updateClearButton();
        }, 400);
    });
    textSpan.addEventListener("dblclick", function (e) {
        e.stopPropagation(); // 阻止事件冒泡
        const input = document.createElement("input");
        input.type = "text";
        input.value = task.text;
        textSpan.replaceWith(input);
        input.focus();

        input.addEventListener("keydown", function (e) {
            if (e.key === "Enter") {
                const newText = input.value.trim();
                if (newText === "") {
                    alert("Task cannot be empty.");
                    return;
                }

                task.text = newText;
                localStorage.setItem("tasks", JSON.stringify(tasks));
                applyFilter();
                updateStats();
                updateClearButton();
            }

            if (e.key === "Escape") {
                applyFilter();
                updateStats();
                updateClearButton();
            }
        });
        input.addEventListener("blur", function () {
            const newText = input.value.trim();

            if (newText === "") {
                applyFilter(); // 还原
                updateStats();
                updateClearButton();
                return;
            }

            task.text = newText;
            localStorage.setItem("tasks", JSON.stringify(tasks));
            applyFilter();
            updateStats();
            updateClearButton();
        });

    });

    // 把 Delete 按钮放进 li 中
    li.appendChild(deleteBtn);

    // 把整个 li 放进任务列表 ul 中
    taskList.appendChild(li);
}

clearCompletedBtn.addEventListener("click", function () {
    tasks = tasks.filter(task => !task.completed);
    localStorage.setItem("tasks", JSON.stringify(tasks));

    applyFilter();
    updateStats();
    updateClearButton();
});

function updateClearButton() {
    clearCompletedBtn.disabled = !tasks.some(task => task.completed);
}

function updateStats() {
    const activeCount = tasks.filter(task => !task.completed).length;
    const completedCount = tasks.filter(task => task.completed).length;
    document.querySelector("#stats").textContent = `Active: ${activeCount} | Completed: ${completedCount}`;
}


// ===============================
// 7. 渲染“整个任务列表”
// ===============================

function renderTasks(taskArray) {

    // 先清空页面上的旧任务
    // 否则重新渲染时会重复显示
    taskList.innerHTML = "";

    // 遍历传进来的任务数组
    // 一个一个调用 addTaskToPage
    taskArray.forEach(function (task) {
        addTaskToPage(task);
    });
    updateEmptyMessage(taskArray);
}
// 应用筛选条件，重新渲染页面
function applyFilter() {

    const priorityOrder = {
        high: 3,
        medium: 2,
        low: 1
    };

    // 1️⃣ 排序
    tasks.sort((a, b) => {
        if (a.completed !== b.completed) {
            return a.completed - b.completed;
        }
        return priorityOrder[b.priority] - priorityOrder[a.priority];
    });

    let filteredTasks = tasks;

    // 2️⃣ 状态筛选
    if (currentFilter === "active") {
        filteredTasks = filteredTasks.filter(task => !task.completed);
    } else if (currentFilter === "completed") {
        filteredTasks = filteredTasks.filter(task => task.completed);
    }

    // ⭐ 3️⃣ priority 筛选（你缺的）
    if (currentPriorityFilter !== "all") {
        filteredTasks = filteredTasks.filter(task => task.priority === currentPriorityFilter);
    }

    // 4️⃣ 渲染
    renderTasks(filteredTasks);

    updateActiveButton();
    updatePageTitle();
}

function updateEmptyMessage(taskArray) {
    const emptyMessage = document.querySelector("#emptyMessage");
    if (taskArray.length === 0) {
        emptyMessage.style.display = "block";
    } else {
        emptyMessage.style.display = "none";
    }
}

function updateActiveButton() {
    allBtn.classList.remove("active");
    activeBtn.classList.remove("active");
    completedBtn.classList.remove("active");

    if (currentFilter === "all") {
        allBtn.classList.add("active");
    } else if (currentFilter === "active") {
        activeBtn.classList.add("active");
    } else if (currentFilter === "completed") {
        completedBtn.classList.add("active");
    }
}
function updatePageTitle() {
    const title = document.querySelector("#pageTitle");
    if (currentFilter === "all") {
        title.textContent = "All Tasks";
    } else if (currentFilter === "active") {
        title.textContent = "Active Tasks";
    } else if (currentFilter === "completed") {
        title.textContent = "Completed Tasks";
    }
}