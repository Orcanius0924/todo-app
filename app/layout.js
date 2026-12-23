import { Zen_Kaku_Gothic_New } from "next/font/google";
import "./globals.css";

const font = Zen_Kaku_Gothic_New({ weight: ["400", "700"], subsets: ["latin"] });

export const metadata = {
  title: "ToDo",
  description: "シンプルなタスク管理アプリ",
};

export default function RootLayout({ children }) {
  return (
    <html lang="ja">
      <body className={font.className}>{children}</body>
    </html>
  );
}
