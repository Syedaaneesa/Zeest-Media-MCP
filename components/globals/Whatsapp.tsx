const Whatsapp = () => {
  return (
    <a
      href="https://wa.me/+17862443896"
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      className="
        fixed bottom-24 right-7 z-50
        transition-transform duration-300
        hover:scale-110 hover:rotate-6
        active:scale-95
      "
    >
      <div className="absolute inset-0 rounded-full bg-green-500 opacity-30 animate-ping"></div>

      <img
        src="/logo/wtsp.svg"
        alt="WhatsApp"
        className="relative w-16"
      />
    </a>
  );
};

export default Whatsapp;