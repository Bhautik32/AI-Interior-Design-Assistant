# AI Interior Design Assistant

An AI-powered web chatbot that helps users explore interior design ideas and
receive practical suggestions for their living spaces.

The application uses **Python and Flask** for the backend,
**HTML, CSS, and JavaScript** for the interface, and a pretrained large
language model (LLM) accessed through
[Hugging Face Inference Providers](https://huggingface.co/inference-providers).

## Features

- AI assistance for bedrooms, living rooms, kitchens, furniture, wall colors,
  lighting, flooring, storage, and other interior design topics
- Conversation context based on the messages in the active chat
- Persistent chat history stored in browser Local Storage
- New-chat, reopen, delete-chat, and clear-history controls
- Quick prompts for common interior design requests
- Responsive chat interface for desktop and mobile devices
- Environment-based Hugging Face API configuration

## Technologies Used

| Technology | Purpose |
| --- | --- |
| Python | Backend programming |
| Flask | Web application framework |
| HTML | Webpage structure |
| CSS | Styling and responsive layout |
| JavaScript | Chat interactions and Local Storage |
| Hugging Face | Access to a hosted AI language model |
| `huggingface_hub` | Hugging Face API integration |
| `python-dotenv` | Environment variable management |
| Gunicorn | Production web server |

## Project Structure

```text
.
├── app.py                  # Flask routes and Hugging Face integration
├── requirements.txt        # Python dependencies
├── Procfile                # Gunicorn deployment command
├── README.md
├── .env                    # Local API configuration (not committed)
├── templates/
│   └── index.html          # Chat interface markup
└── static/
    ├── css/
    │   └── style.css       # Application styles
    └── js/
        └── script.js       # Chat logic and browser history
```

## Installation and Setup

### 1. Clone the Repository

```powershell
git clone https://github.com/Bhautik32/AI-Interior-Design-Assistant
cd AI-Interior-Design-Assistant
```

### 2. Create a Virtual Environment

```powershell
py -m venv venv
```

Activate it on Windows:

```powershell
.\venv\Scripts\Activate.ps1
```

On macOS or Linux:

```bash
source venv/bin/activate
```

### 3. Install Dependencies

```powershell
python -m pip install --upgrade pip
pip install -r requirements.txt
```

### 4. Configure Hugging Face

Create a `.env` file in the project root:

```dotenv
HUGGINGFACE_API_TOKEN=your_hugging_face_token
HF_MODEL=your_supported_chat_model
PORT=5000
```

Replace the example values with a valid Hugging Face token and a supported
chat model. `HF_MODEL` and `PORT` may be omitted when using the application's
default model and port configuration.

> Never commit `.env` or expose an API token in source control.

### 5. Run the Application

Development server:

```powershell
python app.py
```

Open [http://127.0.0.1:5000](http://127.0.0.1:5000).

Production server:

```powershell
gunicorn app:app
```

The included `Procfile` also uses:

```text
web: gunicorn app:app
```

## How the Application Works

1. The user enters a message in the chatbot interface.
2. JavaScript collects the active conversation messages.
3. The messages are sent to Flask through a `POST /chat` request.
4. Flask validates the request and adds the interior design system prompt.
5. The backend sends the most recent 30 messages to Hugging Face Inference
   Providers.
6. The selected pretrained LLM generates a response.
7. Flask returns the response as JSON.
8. JavaScript displays the response in the chatbot interface.
9. The browser saves the conversation in Local Storage.

## System Architecture

```text
User
  |
  v
HTML / CSS / JavaScript
  |
  v
POST /chat
  |
  v
Flask backend (app.py)
  |
  v
Hugging Face Inference Providers
  |
  v
Pretrained language model
  |
  v
JSON response
  |
  v
Chatbot interface
```

## Chat History and Conversation Context

The application uses two mechanisms to manage conversations:

### Current conversation context

JavaScript maintains the messages of the active conversation and sends recent
messages to Flask. The backend sends at most the 30 most recent messages,
together with the system prompt, to the AI model.

### Persistent chat history

The application uses browser `localStorage` to save conversations. Users can:

- Start a new conversation
- View previous conversations
- Reopen an existing conversation
- Delete individual conversations
- Clear all saved conversations

Chat history is stored locally in the browser. This version does not use a
server-side database, so conversations are not synchronized between browsers
or devices.

## API Endpoints

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/` | Displays the chatbot interface |
| `POST` | `/chat` | Receives messages and returns an AI-generated response |
| `GET` | `/health` | Checks application status and Hugging Face configuration |

Health-check example:

```powershell
curl http://127.0.0.1:5000/health
```

Chat-request example:

```json
{
  "messages": [
    {
      "role": "user",
      "content": "How can I make a small bedroom feel larger?"
    }
  ]
}
```

## Limitations

- The application uses a pretrained language model; it does not train an AI
  model.
- Responses depend on the availability of the selected Hugging Face model.
- Chat history is stored in browser Local Storage rather than a server-side
  database.
- Conversations are not synchronized across browsers or devices.
- The assistant cannot physically inspect a room unless an image-input feature
  is added.
- AI-generated suggestions may not account for every structural, electrical,
  safety, or building-code requirement.

## Future Enhancements

- Image upload and room analysis
- AI-generated interior design images
- User authentication and personalized accounts
- Server-side database integration for chat history
- Multilingual chatbot support
- Budget-based furniture and decoration recommendations
- Downloadable conversation history

## Author

**Sarvaiya Bhautik**

BCA — Artificial Intelligence and Data Analytics

## License

This project was developed for academic and educational purposes. No explicit
open-source license is included unless one is added to the repository.
