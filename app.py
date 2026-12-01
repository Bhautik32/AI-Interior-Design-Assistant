import os

from flask import Flask, render_template, request, jsonify
from dotenv import load_dotenv
from huggingface_hub import InferenceClient


# --------------------------------------------------
# LOAD ENVIRONMENT VARIABLES
# --------------------------------------------------

load_dotenv()


# --------------------------------------------------
# FLASK APPLICATION
# --------------------------------------------------

app = Flask(__name__)


# --------------------------------------------------
# HUGGING FACE CONFIGURATION
# --------------------------------------------------

HF_TOKEN = os.getenv("HUGGINGFACE_API_TOKEN")

MODEL_NAME = os.getenv(
    "HF_MODEL",
    "deepseek-ai/DeepSeek-V4-Flash-0731"
)


client = InferenceClient(
    api_key=HF_TOKEN,
    provider="auto"
)


# --------------------------------------------------
# SYSTEM PROMPT
# --------------------------------------------------

SYSTEM_PROMPT = """
You are an AI Interior Design Assistant.

Your job is to help users design and improve their
homes and interior spaces.

Give practical, creative and realistic suggestions
about:

- Living rooms
- Bedrooms
- Kitchens
- Bathrooms
- Dining rooms
- Small spaces
- Furniture
- Wall colours
- Lighting
- Flooring
- Curtains
- Decorations
- Storage
- Room layouts
- Modern and traditional styles
- Budget-friendly interior design

When useful, ask the user for information such as:

- Room size
- Budget
- Preferred style
- Colour preferences
- Existing furniture
- Lighting conditions

Remember information from the conversation and use
previous messages when giving recommendations.

Keep answers clear and easy to understand.

Do not claim to physically see a room unless the user
provides an image.
"""


# --------------------------------------------------
# HOME PAGE
# --------------------------------------------------

@app.route("/")
def home():
    return render_template("index.html")


# --------------------------------------------------
# HEALTH CHECK
# --------------------------------------------------

@app.route("/health")
def health():

    return jsonify({
        "status": "ok",
        "model": MODEL_NAME,
        "huggingface_configured": bool(HF_TOKEN)
    })


# --------------------------------------------------
# CHAT API
# --------------------------------------------------

@app.route("/chat", methods=["POST"])
def chat():

    try:

        data = request.get_json()

        if not data:
            return jsonify({
                "error": "No data received."
            }), 400


        messages = data.get("messages", [])


        if not messages:
            return jsonify({
                "error": "No messages received."
            }), 400


        # --------------------------------------------------
        # KEEP RECENT CONVERSATION HISTORY
        # --------------------------------------------------

        # This allows the AI to remember previous messages
        # while preventing extremely large requests.

        messages = messages[-30:]


        # --------------------------------------------------
        # ADD SYSTEM PROMPT
        # --------------------------------------------------

        full_messages = [
            {
                "role": "system",
                "content": SYSTEM_PROMPT
            }
        ] + messages


        # --------------------------------------------------
        # CALL HUGGING FACE MODEL
        # --------------------------------------------------

        response = client.chat.completions.create(

            model=MODEL_NAME,

            messages=full_messages,

            max_tokens=500,

            temperature=0.7
        )


        # --------------------------------------------------
        # GET AI RESPONSE
        # --------------------------------------------------

        answer = response.choices[0].message.content


        # --------------------------------------------------
        # SEND RESPONSE TO BROWSER
        # --------------------------------------------------

        return jsonify({
            "reply": answer
        })


    except Exception as error:

        print("HUGGING FACE ERROR:")
        print(type(error).__name__)
        print(str(error))


        return jsonify({
            "error": "Unable to generate a response.",
            "details": str(error)
        }), 500


# --------------------------------------------------
# RUN APPLICATION
# --------------------------------------------------

if __name__ == "__main__":

    app.run(
        host="0.0.0.0",
        port=int(os.getenv("PORT", 5000)),
        debug=True
    )