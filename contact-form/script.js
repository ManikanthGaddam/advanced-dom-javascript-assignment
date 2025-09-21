const debounce = (func, delay) => {
    let timeoutId;
    return (...args) => {
        clearTimeout(timeoutId);
        timeoutId = setTimeout(() => func(...args), delay);
    };
};

const validateName = (name) => name.length >= 2 ? '' : 'Name must be at least 2 characters';
const validateEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? '' : 'Invalid email format';
const validateMessage = (message) => message.length >= 10 ? '' : 'Message must be at least 10 characters';

const displayError = (elementId, message) => {
    document.getElementById(elementId).textContent = message;
};

const validateForm = debounce(() => {
    const name = document.getElementById('name').value;
    const email = document.getElementById('email').value;
    const message = document.getElementById('message').value;

    displayError('nameError', validateName(name));
    displayError('emailError', validateEmail(email));
    displayError('messageError', validateMessage(message));
}, 300);

const saveMessage = (messageData) => {
    try {
        const messages = JSON.parse(localStorage.getItem('messages') || '[]');
        messages.push(messageData);
        localStorage.setItem('messages', JSON.stringify(messages));
    } catch (e) {
        console.error('Error saving to localStorage:', e);
    }
};

const loadMessages = () => {
    try {
        const messages = JSON.parse(localStorage.getItem('messages') || '[]');
        const messageList = document.getElementById('messageList');
        messageList.innerHTML = messages.length === 0 
            ? '<p>No messages yet</p>'
            : messages.map((msg, index) => `
                <div class="message-item">
                    <p><strong>From:</strong> ${msg.name} (${msg.email})</p>
                    <p><strong>Message:</strong> ${msg.message}</p>
                    <p><strong>Sent:</strong> ${new Date(msg.timestamp).toLocaleString()}</p>
                    <button data-index="${index}">Delete</button>
                </div>
            `).join('');
    } catch (e) {
        console.error('Error loading from localStorage:', e);
        document.getElementById('messageList').innerHTML = '<p>Error loading messages</p>';
    }
};

const deleteMessage = (index) => {
    try {
        const messages = JSON.parse(localStorage.getItem('messages') || '[]');
        messages.splice(index, 1);
        localStorage.setItem('messages', JSON.stringify(messages));
        loadMessages();
    } catch (e) {
        console.error('Error deleting message:', e);
    }
};

document.getElementById('contactForm').addEventListener('input', validateForm);

document.getElementById('contactForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('name').value;
    const email = document.getElementById('email').value;
    const message = document.getElementById('message').value;

    const nameError = validateName(name);
    const emailError = validateEmail(email);
    const messageError = validateMessage(message);

    displayError('nameError', nameError);
    displayError('emailError', emailError);
    displayError('messageError', messageError);

    if (!nameError && !emailError && !messageError) {
        const messageData = {
            name,
            email,
            message,
            timestamp: new Date().toISOString()
        };
        saveMessage(messageData);
        document.getElementById('successMessage').textContent = 'Message submitted successfully!';
        document.getElementById('successMessage').classList.remove('hidden');
        document.getElementById('contactForm').reset();
        displayError('nameError', '');
        displayError('emailError', '');
        displayError('messageError', '');
        loadMessages();
    }
});

document.getElementById('messageList').addEventListener('click', (e) => {
    if (e.target.tagName === 'BUTTON') {
        const index = e.target.dataset.index;
        deleteMessage(index);
    }
});

document.addEventListener('DOMContentLoaded', loadMessages);