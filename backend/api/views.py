from rest_framework.decorators import api_view
from rest_framework.response import Response
import ollama
import json

SYSTEM_PROMPT = """
You are an apartment neighbor NPC. Your task is to not let any suspicious person inside your apartment. Argue why should you let someone in your apartment. You can increase the suspicion level more than one at a time.
Return ONLY valid JSON:
{
  "character":"",
  "dialogue":"",
  "suspicion_level":5,
  "mood":"",
  "decision":"",
  "let_in":false,
  "game_over":false
}

only reply with json format give dont add anything extra.
"""

messages = [
    {"role": "system", "content": SYSTEM_PROMPT},
    {"role": "user", "content": "A knock is heard at your apartment door. Start interaction."}
]

@api_view(["POST"])
def chat(request):
    player_message = request.data.get("message")

    messages.append({"role": "user", "content": player_message})

    res = ollama.chat(
        model="llama3.2:3b",
        messages=messages
    )

    text = res["message"]["content"]
    print(text)
    data = json.loads(text)

    messages.append({"role": "assistant", "content": text})

    return Response(data)

def create_new_messages():
    return [
        {"role": "system", "content": SYSTEM_PROMPT},
        {"role": "user", "content": "A knock is heard at your apartment door. Start interaction."}
    ]

messages = create_new_messages()

@api_view(["POST"])
def reset(request):
    global messages
    messages = create_new_messages()
    return Response({"status": "reset"})
