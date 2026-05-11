"""
第8章 示例：RAG (检索增强生成) 最简实现
运行前: pip install openai python-dotenv chromadb
"""
import os
from openai import OpenAI
from dotenv import load_dotenv

load_dotenv()

client = OpenAI(
    api_key=os.getenv("LLM_API_KEY"),
    base_url=os.getenv("LLM_BASE_URL"),
)
MODEL = os.getenv("LLM_MODEL_ID", "deepseek-chat")

# 模拟知识库文档
DOCUMENTS = [
    "AI Agent 是一种能够感知环境并采取行动以实现目标的智能系统。",
    "ReAct 模式将推理(Reasoning)和行动(Acting)结合在一个循环中。",
    "MCP 协议由 Anthropic 提出，用于标准化 AI 模型与外部工具的通信。",
    "RAG 通过检索相关文档并将它们作为上下文注入 LLM 的提示中。",
]

def simple_retrieve(query: str, docs: list[str], top_k: int = 2) -> list[str]:
    """简单的关键词检索（生产环境请用向量检索）"""
    keywords = set(query.lower().split())
    scored = []
    for doc in docs:
        score = sum(1 for kw in keywords if kw in doc.lower())
        if score > 0:
            scored.append((score, doc))
    scored.sort(key=lambda x: x[0], reverse=True)
    return [doc for _, doc in scored[:top_k]]

def rag_ask(query: str) -> str:
    retrieved = simple_retrieve(query, DOCUMENTS)
    context = "\n".join(retrieved)

    response = client.chat.completions.create(
        model=MODEL,
        messages=[
            {"role": "system", "content": f"基于以下知识库回答问题:\n{context}"},
            {"role": "user", "content": query},
        ],
    )
    return response.choices[0].message.content or ""

if __name__ == "__main__":
    result = rag_ask("什么是 ReAct 模式？")
    print(f"回答: {result}")
