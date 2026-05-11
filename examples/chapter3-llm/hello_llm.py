"""
第3章 示例：大语言模型基础 — LLM API 调用
在运行前请确保：
  1. pip install openai python-dotenv
  2. 在 .env 文件中配置 LLM_API_KEY / LLM_MODEL_ID / LLM_BASE_URL
"""
import os
from openai import OpenAI
from dotenv import load_dotenv

load_dotenv()

client = OpenAI(
    api_key=os.getenv("LLM_API_KEY"),
    base_url=os.getenv("LLM_BASE_URL"),
)

response = client.chat.completions.create(
    model=os.getenv("LLM_MODEL_ID", "deepseek-chat"),
    messages=[
        {"role": "system", "content": "你是一个有用的 AI 助手。"},
        {"role": "user", "content": "用一句话解释什么是 AI Agent。"},
    ],
    temperature=0.7,
)

print(response.choices[0].message.content)
