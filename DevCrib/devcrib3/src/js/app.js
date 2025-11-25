
// Application state and DOM elements
class TodoApp {
    constructor() {
        this.tasks = [];
        this.initializeElements();
        this.loadTasks();
        this.attachEventListeners();
        this.updateUI();
    }

    // Initialize DOM element references
    initializeElements() {
        this.taskInput = document.getElementById('taskInput');
        this.addTaskBtn = document.getElementById('addTaskBtn');
        this.tasksContainer = document.getElementById('tasksContainer');
        this.emptyState = document.getElementById('emptyState');
        this.taskCounter = document.getElementById('taskCounter');
    }

    // Attach event listeners for user interactions
    attachEventListeners() {
        // Add task on button click
        this.addTaskBtn.addEventListener('click', () => this.addTask());
        
        // Add task on Enter key press
        this.taskInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.addTask();
            }
        });
        
        // Real-time input validation
        this.taskInput.addEventListener('input', () => {
            this.validateInput();
        });
    }

    // Validate task input
    validateInput() {
        const value = this.taskInput.value.trim();
        this.addTaskBtn.disabled = value.length === 0;
    }

    // Add a new task to the list
    addTask() {
        const taskText = this.taskInput.value.trim();
        
        // Validate input
        if (!taskText) {
            this.showTemporaryMessage('Please enter a task', 'error');
            return;
        }

        if (taskText.length > 100) {
            this.showTemporaryMessage('Task must be 100 characters or less', 'error');
            return;
        }

        // Create new task object
        const newTask = {
            id: Date.now().toString(),
            text: taskText,
            completed: false,
            createdAt: new Date().toISOString()
        };

        // Add to tasks array and update UI
        this.tasks.unshift(newTask);
        this.saveTasks();
        this.updateUI();
        this.clearInput();
        
        // Show success message
        this.showTemporaryMessage('Task added successfully!', 'success');
    }

    // Delete a task with animation
    deleteTask(taskId) {
        const taskElement = document.querySelector(`[data-task-id="${taskId}"]`);
        
        if (taskElement) {
            // Add removal animation
            taskElement.classList.add('removing');
            
            // Remove from array after animation
            setTimeout(() => {
                this.tasks = this.tasks.filter(task => task.id !== taskId);
                this.saveTasks();
                this.updateUI();
            }, 300);
        }
    }

    // Toggle task completion status
    toggleTaskCompletion(taskId) {
        this.tasks = this.tasks.map(task => 
            task.id === taskId ? { ...task, completed: !task.completed } : task
        );
        this.saveTasks();
        this.updateUI();
    }

    // Clear the input field
    clearInput() {
        this.taskInput.value = '';
        this.taskInput.focus();
        this.validateInput();
    }

    // Save tasks to localStorage
    saveTasks() {
        try {
            localStorage.setItem('todoAppTasks', JSON.stringify(this.tasks));
        } catch (error) {
            console.error('Error saving tasks to localStorage:', error);
            this.showTemporaryMessage('Error saving tasks', 'error');
        }
    }

    // Load tasks from localStorage
    loadTasks() {
        try {
            const savedTasks = localStorage.getItem('todoAppTasks');
            if (savedTasks) {
                this.tasks = JSON.parse(savedTasks);
            }
        } catch (error) {
            console.error('Error loading tasks from localStorage:', error);
            this.tasks = [];
        }
    }

    // Update the entire UI based on current state
    updateUI() {
        this.renderTasks();
        this.updateTaskCounter();
        this.toggleEmptyState();
    }

    // Render all tasks in the container
    renderTasks() {
        // Clear current tasks
        this.tasksContainer.innerHTML = '';
        
        // Add each task to the DOM
        this.tasks.forEach(task => {
            const taskElement = this.createTaskElement(task);
            this.tasksContainer.appendChild(taskElement);
        });
    }

    // Create DOM element for a single task
    createTaskElement(task) {
        const taskElement = document.createElement('div');
        taskElement.className = 'task-item';
        taskElement.setAttribute('data-task-id', task.id);
        
        taskElement.innerHTML = `
            <div class="task-checkbox ${task.completed ? 'checked' : ''}" 
                 onclick="app.toggleTaskCompletion('${task.id}')">
            </div>
            <span class="task-text ${task.completed ? 'completed' : ''}">
                ${this.escapeHtml(task.text)}
            </span>
            <button class="delete-task-btn" 
                    onclick="app.deleteTask('${task.id}')"
                    aria-label="Delete task">
                ×
            </button>
        `;
        
        return taskElement;
    }

    // Update the task counter display
    updateTaskCounter() {
        const totalTasks = this.tasks.length;
        const completedTasks = this.tasks.filter(task => task.completed).length;
        
        if (totalTasks === 0) {
            this.taskCounter.textContent = '0 tasks';
        } else if (completedTasks === totalTasks) {
            this.taskCounter.textContent = `All ${totalTasks} tasks completed! 🎉`;
        } else {
            this.taskCounter.textContent = `${completedTasks}/${totalTasks} completed`;
        }
    }

    // Show/hide empty state based on task count
    toggleEmptyState() {
        if (this.tasks.length === 0) {
            this.emptyState.style.display = 'block';
            this.tasksContainer.style.display = 'none';
        } else {
            this.emptyState.style.display = 'none';
            this.tasksContainer.style.display = 'flex';
        }
    }

    // Show temporary message to user
    showTemporaryMessage(message, type = 'info') {
        const messageElement = document.createElement('div');
        messageElement.className = `temp-message temp-message-${type}`;
        messageElement.textContent = message;
        messageElement.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${type === 'error' ? '#ef4444' : '#10b981'};
            color: white;
            padding: 12px 20px;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            z-index: 1000;
            animation: slideInRight 0.3s ease;
        `;
        
        document.body.appendChild(messageElement);
        
        // Remove message after 3 seconds
        setTimeout(() => {
            messageElement.style.animation = 'slideOutRight 0.3s ease forwards';
            setTimeout(() => {
                if (messageElement.parentNode) {
                    messageElement.parentNode.removeChild(messageElement);
                }
            }, 300);
        }, 3000);
    }

    // Escape HTML to prevent XSS
    escapeHtml(unsafe) {
        return unsafe
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    }
}

// Add CSS for temporary messages
const messageStyles = document.createElement('style');
messageStyles.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
`;
document.head.appendChild(messageStyles);

// Initialize the application when DOM is loaded
let app;
document.addEventListener('DOMContentLoaded', () => {
    app = new TodoApp();
});

// Make app globally available for onclick handlers
window.app = app;