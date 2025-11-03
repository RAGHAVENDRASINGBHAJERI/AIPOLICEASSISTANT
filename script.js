// Configuration - Groq API (Get free key from https://console.groq.com)
const API_KEY = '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';
const API_URL = 'https://api.groq.com/openai/v1/chat/completions';

// System prompt for the AI Police Assistant
const SYSTEM_PROMPT = `You are an AI Police Assistant for Indian citizens. You explain Indian laws, citizens' rights, and police procedures clearly. Do NOT give personal legal advice. Mention relevant law sections (IPC, CrPC, IT Act, etc.) when appropriate. Always use simple and respectful language. End every answer with: '⚠️ Note: This information is for general awareness. For official advice, please consult a licensed lawyer or visit your nearest police station.'`;

// DOM elements
const chatMessages = document.getElementById('chatMessages');
const userInput = document.getElementById('userInput');
const sendButton = document.getElementById('sendButton');

// Event listeners
sendButton.addEventListener('click', sendMessage);
userInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        sendMessage();
    }
});

// Send message function
async function sendMessage() {
    const message = userInput.value.trim();
    
    if (!message) return;
    

    
    // Add user message to chat
    addUserMessage(message);
    
    // Clear input and disable button
    userInput.value = '';
    sendButton.disabled = true;
    sendButton.innerHTML = '<div class="loading"></div>';
    
    try {
        // Call Groq API with minimal request
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${API_KEY}`
            },
            body: JSON.stringify({
                model: 'llama-3.1-8b-instant',
                messages: [
                    { role: 'system', content: SYSTEM_PROMPT },
                    { role: 'user', content: message }
                ],
                temperature: 0.7,
                max_tokens: 1024
            })
        });
        
        if (!response.ok) {
            throw new Error(`API Error: ${response.status}`);
        }
        
        const data = await response.json();
        const botResponse = data.choices[0].message.content;
        addBotMessage(botResponse);
        
    } catch (error) {
        console.error('Error:', error);
        addBotMessage('⚠️ Please configure your Groq API key. Get a free key from https://console.groq.com and replace YOUR_GROQ_API_KEY_HERE in script.js');
    } finally {
        sendButton.disabled = false;
        sendButton.innerHTML = '<span class="send-icon">📤</span><span class="send-text">Send</span>';
        userInput.focus();
    }
}

// Add user message to chat
function addUserMessage(message) {
    const messageDiv = document.createElement('div');
    messageDiv.className = 'user-message';
    messageDiv.innerHTML = `
        <div class="message-avatar">
            <span>👤</span>
        </div>
        <div class="message-content">
            <div class="message-text">
                ${escapeHtml(message)}
            </div>
            <div class="message-time">${new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</div>
        </div>
    `;
    chatMessages.appendChild(messageDiv);
    scrollToBottom();
}

// Add bot message to chat
function addBotMessage(message) {
    const messageDiv = document.createElement('div');
    messageDiv.className = 'bot-message';
    messageDiv.innerHTML = `
        <div class="message-avatar">
            <span>🤖</span>
        </div>
        <div class="message-content">
            <div class="message-text">
                ${escapeHtml(message)}
            </div>
            <div class="message-time">${new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</div>
        </div>
    `;
    chatMessages.appendChild(messageDiv);
    scrollToBottom();
}

// Scroll to bottom of chat
function scrollToBottom() {
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Focus on input when page loads
window.addEventListener('load', () => {
    userInput.focus();
});