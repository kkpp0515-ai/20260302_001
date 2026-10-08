"""DingTalk カスタムロボット(Webhook)へメッセージを送る。

使い方:
  python send_dingtalk.py --file message.md --title "バナー制作割合 更新"
  python send_dingtalk.py --file message.md --dry-run   # 送信せず内容だけ表示

環境変数:
  DINGTALK_WEBHOOK  必須。https://oapi.dingtalk.com/robot/send?access_token=...
  DINGTALK_SECRET   任意。ロボットのセキュリティ設定が「署名(加签)」の場合のみ SEC... を設定
"""
import argparse
import base64
import hashlib
import hmac
import json
import os
import sys
import time
import urllib.parse
import urllib.request


def signed_url(webhook: str, secret: str) -> str:
    ts = str(round(time.time() * 1000))
    string_to_sign = f"{ts}\n{secret}".encode("utf-8")
    sign = base64.b64encode(
        hmac.new(secret.encode("utf-8"), string_to_sign, hashlib.sha256).digest()
    )
    return f"{webhook}&timestamp={ts}&sign={urllib.parse.quote_plus(sign)}"


def main() -> int:
    p = argparse.ArgumentParser()
    p.add_argument("--file", required=True, help="送信本文(Markdown)のファイル")
    p.add_argument("--title", default="バナー制作割合 更新", help="通知に出るタイトル")
    p.add_argument("--dry-run", action="store_true")
    a = p.parse_args()

    with open(a.file, encoding="utf-8") as f:
        text = f.read().strip()

    payload = {"msgtype": "markdown", "markdown": {"title": a.title, "text": text}}

    if a.dry_run:
        print(json.dumps(payload, ensure_ascii=False, indent=2))
        return 0

    webhook = os.environ.get("DINGTALK_WEBHOOK")
    if not webhook:
        print("ERROR: 環境変数 DINGTALK_WEBHOOK が未設定です", file=sys.stderr)
        return 2
    secret = os.environ.get("DINGTALK_SECRET")
    url = signed_url(webhook, secret) if secret else webhook

    req = urllib.request.Request(
        url,
        data=json.dumps(payload, ensure_ascii=False).encode("utf-8"),
        headers={"Content-Type": "application/json; charset=utf-8"},
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=15) as res:
        body = json.loads(res.read().decode("utf-8"))

    if body.get("errcode") == 0:
        print("OK: 送信しました")
        return 0
    print(f"ERROR: {body}", file=sys.stderr)
    return 1


if __name__ == "__main__":
    sys.exit(main())
