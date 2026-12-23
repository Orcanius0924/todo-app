# ToDoアプリ

タスクの追加・完了チェック・削除ができます。データはブラウザ(localStorage)に保存されます。

## ローカルで起動(Node.js 20.9以上)

    npm install
    npm run dev

http://localhost:3000 を開いてください。

## Vercelへのデプロイ

### GitHub経由(おすすめ)
1. このフォルダの中身をGitHubのリポジトリにpushする
2. https://vercel.com/new でそのリポジトリをインポートする
3. 設定は変更せず「Deploy」を押す

### コマンドから
    npx vercel
