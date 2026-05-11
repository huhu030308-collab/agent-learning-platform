"""
第10章 示例：最简 MCP Server（stdio 模式）
MCP (Model Context Protocol) — Anthropic 提出的 AI 与工具通信协议

此示例演示一个最简 MCP 服务器，暴露一个天气查询工具。
运行方式: python mcp_server_demo.py
（实际 MCP 客户端需要根据协议规范调用，此文件仅为学习参考）
"""
import json
import sys

def get_weather(city: str) -> str:
    """模拟天气查询（生产环境替换为真实 API）"""
    weather_data = {
        "北京": "晴，25°C，湿度 40%",
        "上海": "多云，28°C，湿度 65%",
        "深圳": "阵雨，30°C，湿度 80%",
    }
    return weather_data.get(city, f"未找到 {city} 的天气数据")

# MCP 工具定义（符合 MCP 协议的 JSON Schema 格式）
TOOL_SCHEMA = {
    "name": "get_weather",
    "description": "查询指定城市的天气信息",
    "inputSchema": {
        "type": "object",
        "properties": {
            "city": {
                "type": "string",
                "description": "城市名称，例如：北京、上海、深圳"
            }
        },
        "required": ["city"]
    }
}

def handle_request(request: dict) -> dict:
    """处理 MCP 请求"""
    method = request.get("method", "")
    if method == "tools/list":
        return {"tools": [TOOL_SCHEMA]}
    elif method == "tools/call":
        params = request.get("params", {})
        city = params.get("arguments", {}).get("city", "")
        result = get_weather(city)
        return {"content": [{"type": "text", "text": result}]}
    return {"error": f"未知方法: {method}"}

if __name__ == "__main__":
    print("MCP 天气服务器（学习示例）")
    print(f"暴露工具: {TOOL_SCHEMA['name']}")
    print(f"工具描述: {TOOL_SCHEMA['description']}")

    # 演示：tools/list
    resp1 = handle_request({"method": "tools/list"})
    print(f"\n📋 tools/list:\n{json.dumps(resp1, indent=2, ensure_ascii=False)}")

    # 演示：tools/call
    resp2 = handle_request({
        "method": "tools/call",
        "params": {"name": "get_weather", "arguments": {"city": "北京"}}
    })
    print(f"\n🌤 tools/call:\n{json.dumps(resp2, indent=2, ensure_ascii=False)}")
