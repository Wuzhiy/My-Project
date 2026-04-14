import pdfplumber
import sys

def main():
    file_path = "/Users/wuzhiying/Desktop/01-知识库（资源中心）/05-AI/PM-AI-IDE/吴志颖15967392650-供应链:中后台.pdf"
    
    try:
        print(f"正在加载文件: {file_path}")
        with pdfplumber.open(file_path) as pdf:
            print(f"文件加载成功！总页数: {len(pdf.pages)}\n")
            
            # 读取第一页作为测试
            first_page = pdf.pages[0]
            
            print("====================================")
            print("▍ 场景A：提取纯文本测试 (展示前300字)")
            print("====================================")
            text = first_page.extract_text()
            if text:
                print(text[:300])
                if len(text) > 300:
                    print("...\n(剩余文本省略)")
            else:
                print("⚠️ 未提取到文本（可能是全图片/扫描件）")
                
            print("\n====================================")
            print("▍ 场景B：提取表格及其明细测试")
            print("====================================")
            tables = first_page.extract_tables()
            
            if not tables:
                print("⚠️ 未在当前页面检测到规则的表格。")
            else:
                for table_idx, table in enumerate(tables):
                    print(f"【检测到第 {table_idx + 1} 个表格】 (展示前 10 行)：")
                    for row in table[:10]:
                        # 清理数据：处理 None 并将单元格内的换行符替换为空格以方便在一行内打印
                        clean_row = [str(cell).replace('\n', ' ') if cell is not None else "     " for cell in row]
                        print(" | ".join(clean_row))
                        
    except Exception as e:
        print(f"\n❌ 读取失败，错误信息: {e}")

if __name__ == "__main__":
    main()
