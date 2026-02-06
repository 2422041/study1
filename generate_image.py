import sys
import requests
import json
import os
from janome.tokenizer import Tokenizer

# 環境変数からAPIキーを取得
API_KEY = os.getenv('OPENAI_API_KEY')
API_URL = "https://api.openai.com/v1/images/generations"
if not API_KEY:
    print("APIキーが設定されていません。")
    sys.exit(1)
# 名詞を抽出する関数
def extract_nouns(text):
    tokenizer = Tokenizer()
    nouns = [token.base_form for token in tokenizer.tokenize(text) if token.part_of_speech.startswith('名詞')]
    return nouns

# 画像を生成する関数
def generate_image(prompt):
    headers = {
        "Authorization": f"Bearer {API_KEY}",
        "Content-Type": "application/json",
    }

    data = {
        "prompt": prompt,
        "n": 1,
        "size": "1024x1024"  # 画像のサイズ
    }

    response = requests.post(API_URL, headers=headers, json=data)

    if response.status_code == 200:
        response_data = response.json()
        return response_data['data'][0]['url']  # 生成された画像のURLを返す
    else:
        print(f"画像生成エラー: {response.status_code}, {response.text}")
        return None

if __name__ == '__main__':
    if len(sys.argv) < 2:
        print("使用法: python generate_image.py '<テキスト>'")
        sys.exit(1)

    text = sys.argv[1]
    nouns = extract_nouns(text)

    if not nouns:
        print("名詞が見つかりませんでした。")
        sys.exit(1)

    # 生成する画像のプロンプトを設定
    prompt = f"{', '.join(nouns)} の画像"  # 1枚の画像を生成するためのプロンプト
    image_url = generate_image(prompt)

    if image_url:
        print(f"生成された画像URL: {image_url}")
    else:
        print("画像生成に失敗しました。")