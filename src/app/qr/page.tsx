export const metadata = {
  title: "QR Generator · Eight Beat Measure",
};

export default function QRPage() {
  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="max-w-sm w-full">
        <h1 className="text-2xl font-bold text-text-primary mb-2">QR Generator</h1>
        <p className="text-text-secondary text-sm mb-8">
          Generate a QR code for any URL — useful for flyers, programs, and event signage.
        </p>

        <div className="space-y-4">
          <div>
            <label className="block text-text-secondary text-xs mb-1.5 uppercase tracking-wide">
              URL
            </label>
            <input
              type="url"
              placeholder="https://eightbeatmeasure.com"
              className="w-full bg-surface border border-border-color rounded px-3 py-2.5 text-text-primary text-sm placeholder:text-text-secondary/50 focus:outline-none focus:border-accent transition-colors"
              readOnly
            />
          </div>

          {/* Placeholder QR */}
          <div className="aspect-square bg-surface border border-border-color rounded flex items-center justify-center">
            <p className="text-text-secondary text-sm">QR code appears here</p>
          </div>

          <button
            disabled
            className="w-full py-2.5 rounded bg-accent/30 text-text-secondary text-sm cursor-not-allowed"
          >
            Generate (coming soon)
          </button>
        </div>
      </div>
    </div>
  );
}
