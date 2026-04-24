import Link from "next/link";

const menuItems = [
  {
    href: "/reading",
    label: "よみ もんだい",
    emoji: "📖",
    color: "bg-blue-500 hover:bg-blue-600",
    desc: "かんじのよみかたを こたえよう！",
  },
  {
    href: "/writing",
    label: "かき もんだい",
    emoji: "✏️",
    color: "bg-green-500 hover:bg-green-600",
    desc: "てで かんじを かいてみよう！",
  },
  {
    href: "/review",
    label: "ふくしゅう",
    emoji: "🔄",
    color: "bg-purple-500 hover:bg-purple-600",
    desc: "まちがえたもんだいをやりなおそう！",
  },
  {
    href: "/results",
    label: "せいせき",
    emoji: "🏆",
    color: "bg-pink-500 hover:bg-pink-600",
    desc: "これまでのせいせきをみよう！",
  },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-sky-300 to-blue-100 flex flex-col items-center px-4 py-8">
      <div className="text-center mb-8">
        <div className="text-6xl mb-2">🎌</div>
        <h1 className="text-3xl sm:text-4xl font-black text-blue-900 drop-shadow-sm leading-tight">
          かんじけんてい
          <br />
          <span className="text-yellow-600">8きゅう</span>
          れんしゅう
        </h1>
        <p className="mt-2 text-blue-700 text-base font-bold">
          しょうがく2ねんせい むけ
        </p>
      </div>

      <div className="w-full max-w-md flex flex-col gap-4">
        {menuItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`${item.color} text-white rounded-2xl p-4 flex items-center gap-4 shadow-lg transition-all active:scale-95 hover:shadow-xl`}
          >
            <span className="text-4xl">{item.emoji}</span>
            <div>
              <div className="text-xl font-black">{item.label}</div>
              <div className="text-sm font-medium opacity-90">{item.desc}</div>
            </div>
          </Link>
        ))}
      </div>

      <p className="mt-8 text-sm text-blue-600 font-medium opacity-70">
        がんばれ！合格めざしてれんしゅうしよう🌟
      </p>
    </main>
  );
}
