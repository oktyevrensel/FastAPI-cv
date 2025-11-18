import Image from "next/image";

type Props = {
  title: string;
  description: string;
  icon?: string;
};

export default function Card({ title, description, icon }: Props) {
  return (
    <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 p-5 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-center gap-3 mb-3">
        {icon && <Image src={icon} alt="" width={24} height={24} />}
        <h3 className="text-lg font-semibold">{title}</h3>
      </div>
      <p className="text-sm text-zinc-600 dark:text-zinc-400">{description}</p>
    </div>
  );
}