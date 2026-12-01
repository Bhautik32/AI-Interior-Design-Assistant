// AI INTERIOR DESIGN ASSISTANT
// CHAT + PERSISTENT CHAT HISTORY

// DOM ELEMENTS

const messageInput =
    document.getElementById("messageInput");

const sendButton =
    document.getElementById("sendButton");

const messagesContainer =
    document.getElementById("messagesContainer");

const welcomeScreen =
    document.getElementById("welcomeScreen");

const typingContainer =
    document.getElementById("typingContainer");

const newChatButton =
    document.getElementById("newChatButton");

const mobileNewChat =
    document.getElementById("mobileNewChat");

const historyList =
    document.getElementById("historyList");

const emptyHistory =
    document.getElementById("emptyHistory");

const clearHistoryButton =
    document.getElementById("clearHistoryButton");

const sidebar =
    document.getElementById("sidebar");

const menuButton =
    document.getElementById("menuButton");

const closeSidebar =
    document.getElementById("closeSidebar");

const sidebarOverlay =
    document.getElementById("sidebarOverlay");


// ======================================================
// STORAGE KEY
// ======================================================

const STORAGE_KEY = "interior_ai_chat_history";

// CURRENT CHAT

let currentChatId = null;
let conversationHistory = [];


// ======================================================
// LOAD SAVED CHATS
// ======================================================

let savedChats =
    loadChatHistory();


// ======================================================
// INITIALIZE
// ======================================================

initialize();


// ======================================================
// INITIALIZE APPLICATION
// ======================================================

function initialize() {

    renderHistory();

    createNewChat();

}


// ======================================================
// LOAD CHAT HISTORY FROM LOCAL STORAGE
// ======================================================

function loadChatHistory() {

    try {

        const stored =
            localStorage.getItem(STORAGE_KEY);

        if (!stored) {
            return [];
        }

        return JSON.parse(stored);

    } catch (error) {

        console.error(
            "Unable to load chat history:",
            error
        );

        return [];

    }
}


// ======================================================
// SAVE CHAT HISTORY
// ======================================================

function saveChatHistory() {

    localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(savedChats)
    );

}


// ======================================================
// CREATE NEW CHAT
// ======================================================

function createNewChat() {

    currentChatId =
        generateChatId();

    conversationHistory = [];

    messagesContainer.innerHTML = "";

    welcomeScreen.style.display = "flex";

    renderHistory();

    closeMobileSidebar();

    messageInput.focus();

}


// ======================================================
// GENERATE CHAT ID
// ======================================================

function generateChatId() {

    return Date.now().toString() +
        Math.random()
            .toString(36)
            .substring(2, 8);

}


// ======================================================
// ADD MESSAGE TO UI
// ======================================================

function addMessage(
    role,
    content
) {

    welcomeScreen.style.display = "none";


    const messageWrapper =
        document.createElement("div");

    messageWrapper.className =
        `message-row ${role}`;


    const avatar =
        document.createElement("div");

    avatar.className =
        "message-avatar";


    if (role === "assistant") {

        avatar.textContent = "✦";

    } else {

        avatar.textContent = "You";

    }


    const messageBubble =
        document.createElement("div");

    messageBubble.className =
        "message-bubble";


    const messageText =
        document.createElement("div");

    messageText.className =
        "message-text";


    // --------------------------------------------------
    // Convert simple line breaks safely
    // --------------------------------------------------

    messageText.textContent =
        content;


    messageBubble.appendChild(
        messageText
    );


    messageWrapper.appendChild(
        avatar
    );

    messageWrapper.appendChild(
        messageBubble
    );


    messagesContainer.appendChild(
        messageWrapper
    );


    scrollToBottom();

}


// ======================================================
// SAVE CURRENT CHAT
// ======================================================

function saveCurrentChat() {

    if (
        conversationHistory.length === 0
    ) {
        return;
    }


    // --------------------------------------------------
    // Find first user message
    // --------------------------------------------------

    const firstUserMessage =
        conversationHistory.find(
            message =>
                message.role === "user"
        );


    let title =
        firstUserMessage
            ? firstUserMessage.content
            : "New Conversation";


    // --------------------------------------------------
    // Make a short title
    // --------------------------------------------------

    title =
        title.trim();


    if (title.length > 40) {

        title =
            title.substring(0, 40) +
            "...";

    }


    // --------------------------------------------------
    // Check whether chat already exists
    // --------------------------------------------------

    const existingChat =
        savedChats.find(
            chat =>
                chat.id === currentChatId
        );


    if (existingChat) {

        existingChat.title =
            title;

        existingChat.messages =
            conversationHistory;

        existingChat.updatedAt =
            Date.now();

    } else {

        savedChats.unshift({

            id: currentChatId,

            title: title,

            messages: conversationHistory,

            createdAt: Date.now(),

            updatedAt: Date.now()

        });

    }


    // --------------------------------------------------
    // Keep newest chats first
    // --------------------------------------------------

    savedChats.sort(
        (a, b) =>
            b.updatedAt - a.updatedAt
    );


    // --------------------------------------------------
    // Save
    // --------------------------------------------------

    saveChatHistory();

    renderHistory();

}


// ======================================================
// RENDER HISTORY SIDEBAR
// ======================================================

function renderHistory() {

    historyList.innerHTML = "";


    if (savedChats.length === 0) {

        emptyHistory.style.display =
            "flex";

        return;

    }


    emptyHistory.style.display =
        "none";


    savedChats.forEach(
        chat => {

            const historyItem =
                document.createElement("div");


            historyItem.className =
                "history-item";


            if (
                chat.id === currentChatId
            ) {

                historyItem.classList.add(
                    "active"
                );

            }


            // --------------------------------------------------
            // Chat icon
            // --------------------------------------------------

            const chatIcon =
                document.createElement("span");

            chatIcon.className =
                "history-item-icon";

            chatIcon.textContent =
                "✦";


            // --------------------------------------------------
            // Chat title
            // --------------------------------------------------

            const chatTitle =
                document.createElement("span");

            chatTitle.className =
                "history-item-title";

            chatTitle.textContent =
                chat.title;


            // --------------------------------------------------
            // Delete button
            // --------------------------------------------------

            const deleteButton =
                document.createElement("button");

            deleteButton.className =
                "history-delete";

            deleteButton.textContent =
                "×";

            deleteButton.title =
                "Delete conversation";


            deleteButton.addEventListener(
                "click",
                function(event) {

                    event.stopPropagation();

                    deleteChat(chat.id);

                }
            );


            // --------------------------------------------------
            // Assemble item
            // --------------------------------------------------

            historyItem.appendChild(
                chatIcon
            );

            historyItem.appendChild(
                chatTitle
            );

            historyItem.appendChild(
                deleteButton
            );


            // --------------------------------------------------
            // Open chat
            // --------------------------------------------------

            historyItem.addEventListener(
                "click",
                function() {

                    openChat(chat.id);

                }
            );


            historyList.appendChild(
                historyItem
            );

        }
    );

}


// ======================================================
// OPEN SAVED CHAT
// ======================================================

function openChat(chatId) {

    const chat =
        savedChats.find(
            item =>
                item.id === chatId
        );


    if (!chat) {
        return;
    }


    currentChatId =
        chat.id;


    conversationHistory =
        [...chat.messages];


    messagesContainer.innerHTML = "";


    // --------------------------------------------------
    // Hide welcome screen
    // --------------------------------------------------

    welcomeScreen.style.display =
        "none";


    // --------------------------------------------------
    // Display previous messages
    // --------------------------------------------------

    conversationHistory.forEach(
        message => {

            addMessage(
                message.role,
                message.content
            );

        }
    );


    renderHistory();

    closeMobileSidebar();

    scrollToBottom();

}


// ======================================================
// DELETE CHAT
// ======================================================

function deleteChat(chatId) {

    savedChats =
        savedChats.filter(
            chat =>
                chat.id !== chatId
        );


    saveChatHistory();

    renderHistory();


    // --------------------------------------------------
    // If current chat was deleted
    // --------------------------------------------------

    if (
        currentChatId === chatId
    ) {

        createNewChat();

    }

}


// ======================================================
// CLEAR ALL HISTORY
// ======================================================

function clearAllHistory() {

    if (
        savedChats.length === 0
    ) {
        return;
    }


    const confirmed =
        confirm(
            "Are you sure you want to delete all chat history?"
        );


    if (!confirmed) {
        return;
    }


    savedChats = [];

    saveChatHistory();

    createNewChat();

}


// ======================================================
// SEND MESSAGE
// ======================================================

async function sendMessage() {

    const message =
        messageInput.value.trim();


    if (!message) {
        return;
    }


    // --------------------------------------------------
    // Display user message
    // --------------------------------------------------

    addMessage(
        "user",
        message
    );


    // --------------------------------------------------
    // Add to conversation history
    // --------------------------------------------------

    conversationHistory.push({

        role: "user",

        content: message

    });


    // --------------------------------------------------
    // Clear input
    // --------------------------------------------------

    messageInput.value = "";

    resetInputHeight();


    // --------------------------------------------------
    // Show typing indicator
    // --------------------------------------------------

    typingContainer.style.display =
        "flex";


    scrollToBottom();


    try {

        // --------------------------------------------------
        // Send conversation to Flask
        // --------------------------------------------------

        const response =
            await fetch(
                "/chat",
                {

                    method: "POST",

                    headers: {
                        "Content-Type":
                            "application/json"
                    },

                    body: JSON.stringify({

                        messages:
                            conversationHistory

                    })

                }
            );


        const data =
            await response.json();


        // --------------------------------------------------
        // Handle server error
        // --------------------------------------------------

        if (!response.ok) {

            throw new Error(
                data.details ||
                data.error ||
                "Server error"
            );

        }


        // --------------------------------------------------
        // AI response
        // --------------------------------------------------

        const assistantReply =
            data.reply;


        // --------------------------------------------------
        // Add AI response to history
        // --------------------------------------------------

        conversationHistory.push({

            role: "assistant",

            content: assistantReply

        });


        // --------------------------------------------------
        // Hide typing
        // --------------------------------------------------

        typingContainer.style.display =
            "none";


        // --------------------------------------------------
        // Display AI response
        // --------------------------------------------------

        addMessage(
            "assistant",
            assistantReply
        );


        // --------------------------------------------------
        // Save conversation
        // --------------------------------------------------

        saveCurrentChat();


    } catch (error) {

        console.error(
            "Chat error:",
            error
        );


        typingContainer.style.display =
            "none";


        addMessage(
            "assistant",
            "Sorry, I couldn't generate a response right now. Please try again."
        );

    }

}


// ======================================================
// ENTER KEY
// ======================================================

messageInput.addEventListener(
    "keydown",
    function(event) {

        if (
            event.key === "Enter" &&
            !event.shiftKey
        ) {

            event.preventDefault();

            sendMessage();

        }

    }
);


// ======================================================
// SEND BUTTON
// ======================================================

sendButton.addEventListener(
    "click",
    sendMessage
);


// ======================================================
// NEW CHAT BUTTON
// ======================================================

newChatButton.addEventListener(
    "click",
    createNewChat
);


mobileNewChat.addEventListener(
    "click",
    createNewChat
);


// ======================================================
// QUICK IDEA BUTTONS
// ======================================================

document
    .querySelectorAll(".quick-card")
    .forEach(
        button => {

            button.addEventListener(
                "click",
                function() {

                    const message =
                        this.dataset.message;

                    messageInput.value =
                        message;

                    sendMessage();

                }
            );

        }
    );


// ======================================================
// CLEAR HISTORY BUTTON
// ======================================================

clearHistoryButton.addEventListener(
    "click",
    clearAllHistory
);


// ======================================================
// AUTO RESIZE TEXTAREA
// ======================================================

messageInput.addEventListener(
    "input",
    function() {

        this.style.height =
            "auto";

        this.style.height =
            Math.min(
                this.scrollHeight,
                160
            ) + "px";

    }
);


// ======================================================
// RESET TEXTAREA HEIGHT
// ======================================================

function resetInputHeight() {

    messageInput.style.height =
        "auto";

}


// ======================================================
// SCROLL TO BOTTOM
// ======================================================

function scrollToBottom() {

    const chatArea =
        document.getElementById(
            "chatArea"
        );


    setTimeout(
        function() {

            chatArea.scrollTop =
                chatArea.scrollHeight;

        },
        50
    );

}


// ======================================================
// OPEN MOBILE SIDEBAR
// ======================================================

menuButton.addEventListener(
    "click",
    function() {

        sidebar.classList.add(
            "open"
        );

        sidebarOverlay.classList.add(
            "show"
        );

    }
);


// ======================================================
// CLOSE MOBILE SIDEBAR
// ======================================================

closeSidebar.addEventListener(
    "click",
    closeMobileSidebar
);


sidebarOverlay.addEventListener(
    "click",
    closeMobileSidebar
);


function closeMobileSidebar() {

    sidebar.classList.remove(
        "open"
    );

    sidebarOverlay.classList.remove(
        "show"
    );

}