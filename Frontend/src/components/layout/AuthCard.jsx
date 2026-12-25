import Logo from "./Logo.jsx";

const SAMPLE_ITEMS = [
  ["Brand identity", "₹45,000"],
  ["Website, 5 pages", "₹60,000"],
  ["Hosting, 1 year", "₹8,500"],
];

// Login ke side mein sirf sajawat, isliye screen reader se chhupa hai
const SampleInvoice = () => (
  <div aria-hidden="true" className="w-full max-w-md rotate-[-3deg] bg-white p-8 text-[#14171c] shadow-2xl">
    <div className="flex items-start justify-between">
      <p className="text-3xl font-bold tracking-tight">Invoice</p>
      <p className="text-right text-sm text-[#5b6270]">
        Sample
        <br />
        Due in 15 days
      </p>
    </div>
    <div className="mt-10 space-y-3 border-t-2 border-[#14171c] pt-4 text-sm">
      {SAMPLE_ITEMS.map(([name, amount]) => (
        <p key={name} className="flex justify-between border-b border-[#e1e3e8] pb-3">
          <span>{name}</span>
          <span>{amount}</span>
        </p>
      ))}
    </div>
    <div className="mt-6 flex items-end justify-between">
      <span className="rotate-[-8deg] rounded border-3 border-emerald-600 px-3 py-1 text-xl font-bold text-emerald-600">
        Paid
      </span>
      <p className="text-2xl font-bold">₹1,13,500</p>
    </div>
  </div>
);

const AuthCard = ({ title, subtitle, children, footer }) => (
  <main className="grid min-h-screen lg:grid-cols-2">
    <div className="flex flex-col bg-surface p-6 sm:p-10">
      <Logo />
      <div className="mx-auto my-auto w-full max-w-sm py-10">
        <h1 className="text-4xl font-bold tracking-tight">{title}</h1>
        <p className="mt-2 mb-8 text-muted">{subtitle}</p>
        {children}
        {footer && <p className="mt-6 text-sm text-muted">{footer}</p>}
      </div>
    </div>
    <div className="hidden place-items-center overflow-hidden bg-accent p-12 lg:grid">
      <SampleInvoice />
    </div>
  </main>
);

export default AuthCard;
