"""
第4章 示例：ReAct Agent — 边想边做的智能体
"""
import os
import json
from openai import OpenAI
from dotenv import load_dotenv

load_dotenv()

client = OpenAI(
    api_key=os.getenv("LLM_API_KEY"),
    base_url=os.getenv("LLM_BASE_URL"),
)
MODEL = os.getenv("LLM_MODEL_ID", "deepseek-chat")

def calculator(expression: str) -> str:
    """简单的计算器工具"""
    try:
        result = eval(expression)
        return f"计算结果: {result}"
    except Exception as e:
        return f"计算错误: {e}"

TOOLS = [
    {
        "type": "function",
        "function": {
            "name": "calculator",
            "description": "执行数学计算",
            "parameters": {
                "type": "object",
                "properties": {
                    "expression": {"type": "string", "description": "数学表达式"}
                },
                "required": ["expression"]
            }
        }
    }
]

def react_loop(query: str, max_steps: int = 5) -> str:
    messages = [{"role": "user", "content": query}]

    for step in range(max_steps):
        print(f"\n--- Step {step + 1} ---")
        response = client.chat.completions.create(
            model=MODEL, messages=messages, tools=TOOLS
        )
        msg = response.choices[0].message

        if msg.tool_calls:
            for tc in msg.tool_calls:
                args = json.loads(tc.function.arguments)
                result = calculator(args["expression"])
                print(f"🔧 调用工具: {tc.function.name}({args}) → {result}")
                messages.append(msg)
                messages.append({
                    "role": "tool",
                    "tool_call_id": tc.id,
                    "content": result
                })
        else:
            return msg.content or ""

    return "已达到最大步骤数"

if __name__ == "__main__":
    result = react_loop("(123 + 456) * 789 等于多少？")
    print(f"\n✅ 最终回答: {result}")
