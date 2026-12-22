import SettingsForm from "@/components/SettingsForm";

export const metadata = { title: "Settings" };

export default function Page() {
  return (
    <div className="mx-auto max-w-xl space-y-5">
      <h1 className="text-2xl font-semibold">Settings</h1>
      <SettingsForm />
    </div>
  );
}
