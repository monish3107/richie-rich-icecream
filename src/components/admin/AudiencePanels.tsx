import { useEffect, useState } from 'react';
import { Download, Trash2 } from 'lucide-react';
import type { Customer } from '../../types';
import { adminFetch, downloadAdminCsv } from './adminApi';

interface CustomersPanelProps {
  customers: Customer[];
  onRefresh: () => Promise<void>;
}

export function CustomersPanel({ customers, onRefresh }: CustomersPanelProps) {
  const [search, setSearch] = useState('');
  const [consentFilter, setConsentFilter] = useState<'all' | 'whatsapp' | 'email' | 'none'>('all');
  const [exportErr, setExportErr] = useState<string | null>(null);

  const filtered = customers.filter((c) => {
    if (consentFilter === 'whatsapp' && !c.whatsappMarketingConsent) return false;
    if (consentFilter === 'email' && !c.emailMarketingConsent) return false;
    if (consentFilter === 'none' && (c.whatsappMarketingConsent || c.emailMarketingConsent)) {
      return false;
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        c.name.toLowerCase().includes(q) ||
        c.mobile.includes(q) ||
        c.email.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const handleExport = async (channel: 'whatsapp' | 'email' | 'all') => {
    setExportErr(null);
    try {
      await downloadAdminCsv(channel);
    } catch (err) {
      setExportErr(err instanceof Error ? err.message : 'Export failed');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-3xl font-semibold text-[#F6F0E5]">Customers</h2>
          <p className="text-xs text-[#A5A19A] mt-1 tabular-nums">
            {customers.length} total · {customers.filter((c) => c.whatsappMarketingConsent).length} WhatsApp opt-ins
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => handleExport('whatsapp')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#101010] bg-[#C9A45C] hover:bg-[#E5C98A] rounded-sm cursor-pointer whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            Export WhatsApp Opt-ins
          </button>
          <button
            type="button"
            onClick={() => handleExport('email')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#F6F0E5] border border-[#F6F0E5]/20 hover:border-[#C9A45C] rounded-sm cursor-pointer whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            Export Email Opt-ins
          </button>
          <button
            type="button"
            onClick={() => handleExport('all')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#F6F0E5] border border-[#F6F0E5]/20 hover:border-[#C9A45C] rounded-sm cursor-pointer whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            Export All Records
          </button>
        </div>
      </div>

      {exportErr && <p className="text-xs text-[#F2A6A6]">{exportErr}</p>}

      <div className="flex flex-col sm:flex-row gap-3">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search name, mobile, or email..."
          className="flex-1 h-10 px-3.5 bg-[#181715] border border-[#F6F0E5]/12 rounded-sm text-sm text-[#F6F0E5] focus:border-[#C9A45C] focus:outline-none"
        />
        <select
          value={consentFilter}
          onChange={(e) => setConsentFilter(e.target.value as typeof consentFilter)}
          className="h-10 px-3 bg-[#181715] border border-[#F6F0E5]/12 rounded-sm text-sm text-[#F6F0E5]"
        >
          <option value="all">All Customers</option>
          <option value="whatsapp">WhatsApp Opted In</option>
          <option value="email">Email Opted In</option>
          <option value="none">No Marketing Consent</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="p-12 text-center bg-[#181715] border border-[#F6F0E5]/10 rounded-sm">
          <p className="font-display text-2xl text-[#F6F0E5]">
            {customers.length === 0 ? 'No customer registrations yet' : 'No customers match this filter'}
          </p>
          <p className="mt-2 text-xs text-[#A5A19A]">
            {customers.length === 0
              ? 'Share your website or download counter QR codes from the QR Codes tab to start collecting opt-ins.'
              : 'Try a different search or consent filter.'}
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto border border-[#F6F0E5]/10 rounded-sm bg-[#181715]">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#F6F0E5]/10 text-xs text-[#A5A19A]">
              <tr>
                <th className="py-3 px-4 font-medium">Name</th>
                <th className="py-3 px-4 font-medium">Mobile</th>
                <th className="py-3 px-4 font-medium">Email / Birthday</th>
                <th className="py-3 px-4 font-medium">Source</th>
                <th className="py-3 px-4 font-medium">WhatsApp Consent</th>
                <th className="py-3 px-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F6F0E5]/6">
              {filtered.map((c) => (
                <tr key={c.id} className="hover:bg-[#1F1D1A]/60">
                  <td className="py-3 px-4 font-medium text-[#F6F0E5]">{c.name}</td>
                  <td className="py-3 px-4 font-mono tabular-nums text-xs text-[#E5C98A]">{c.mobile}</td>
                  <td className="py-3 px-4 text-xs text-[#A5A19A]">
                    <div>{c.email || '—'}</div>
                    {c.birthday && <div className="mt-0.5 tabular-nums">Birthday: {c.birthday}</div>}
                  </td>
                  <td className="py-3 px-4 text-xs text-[#A5A19A] capitalize">{c.registrationSource}</td>
                  <td className="py-3 px-4 text-xs">
                    <button
                      type="button"
                      onClick={async () => {
                        await adminFetch(`/api/admin/customers/${c.id}/consent`, {
                          method: 'PATCH',
                          body: JSON.stringify({
                            whatsappMarketingConsent: !c.whatsappMarketingConsent,
                          }),
                        });
                        await onRefresh();
                      }}
                      className={`underline underline-offset-4 cursor-pointer ${
                        c.whatsappMarketingConsent ? 'text-[#86EFAC]' : 'text-[#A5A19A]'
                      }`}
                    >
                      {c.whatsappMarketingConsent ? 'Opted In (withdraw)' : 'Not Opted In'}
                    </button>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      type="button"
                      onClick={async () => {
                        if (!window.confirm(`Remove customer record for ${c.name}?`)) return;
                        await adminFetch(`/api/admin/customers/${c.id}`, { method: 'DELETE' });
                        await onRefresh();
                      }}
                      className="p-1.5 text-[#A5A19A] hover:text-[#F2A6A6] cursor-pointer"
                      aria-label={`Delete ${c.name}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

interface QrData {
  joinUrl: string;
  source: string;
  pngDataUrl: string;
  svg: string;
}

export function QrCodesPanel() {
  const [source, setSource] = useState<'counter' | 'packaging' | 'poster' | 'website'>('counter');
  const [baseUrl, setBaseUrl] = useState(() =>
    typeof window !== 'undefined' ? window.location.origin : ''
  );
  const [qr, setQr] = useState<QrData | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      try {
        const res = await adminFetch<QrData>(
          `/api/admin/qr?source=${encodeURIComponent(source)}&baseUrl=${encodeURIComponent(baseUrl)}`
        );
        if (active) setQr(res);
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [source, baseUrl]);

  const downloadPng = () => {
    if (!qr) return;
    const a = document.createElement('a');
    a.href = qr.pngDataUrl;
    a.download = `richie-rich-qr-${source}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  const downloadSvg = () => {
    if (!qr) return;
    const blob = new Blob([qr.svg], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `richie-rich-qr-${source}.svg`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-3xl font-semibold text-[#F6F0E5]">QR Registration Codes</h2>
        <p className="text-xs text-[#A5A19A] mt-1">
          Print and place at the billing counter, takeaway boxes, or promotional standees. Each code tracks where customers joined from.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
        <div className="md:col-span-7 space-y-5 p-6 bg-[#181715] border border-[#F6F0E5]/10 rounded-sm">
          <div>
            <p className="text-xs font-medium text-[#A5A19A] mb-2">Placement Source Tag</p>
            <div className="flex flex-wrap gap-2">
              {(['counter', 'packaging', 'poster', 'website'] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSource(s)}
                  className={`px-4 py-2 text-xs font-medium capitalize rounded-sm border cursor-pointer ${
                    source === s
                      ? 'bg-[#C9A45C] text-[#101010] border-[#C9A45C]'
                      : 'bg-[#101010] text-[#A5A19A] border-[#F6F0E5]/15'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#A5A19A] mb-1.5">
              Public Website Domain
            </label>
            <input
              type="url"
              value={baseUrl}
              onChange={(e) => setBaseUrl(e.target.value)}
              placeholder="https://your-domain.com"
              className="w-full h-10 px-3 bg-[#101010] border border-[#F6F0E5]/15 rounded-sm text-sm text-[#F6F0E5] focus:border-[#C9A45C] focus:outline-none"
            />
          </div>

          {qr && (
            <div className="pt-2">
              <p className="text-xs text-[#A5A19A]">Target Link</p>
              <p className="mt-1 font-mono text-xs text-[#E5C98A] break-all">{qr.joinUrl}</p>
            </div>
          )}

          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              onClick={downloadPng}
              disabled={!qr}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-[#101010] bg-[#C9A45C] hover:bg-[#E5C98A] rounded-sm cursor-pointer disabled:opacity-50"
            >
              <Download className="w-3.5 h-3.5" />
              Download PNG
            </button>
            <button
              type="button"
              onClick={downloadSvg}
              disabled={!qr}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-medium text-[#F6F0E5] border border-[#F6F0E5]/20 hover:border-[#C9A45C] rounded-sm cursor-pointer disabled:opacity-50"
            >
              <Download className="w-3.5 h-3.5" />
              Download SVG
            </button>
          </div>
        </div>

        <div className="md:col-span-5 p-6 bg-[#F6F0E5] text-[#101010] rounded-sm flex flex-col items-center text-center">
          <p className="font-display text-2xl font-semibold">Richie Rich</p>
          <p className="text-xs text-[#593A2B] mt-0.5">Scan for Exclusive Offers</p>
          <div className="my-5 w-52 h-52 flex items-center justify-center">
            {loading || !qr ? (
              <span className="text-xs text-[#593A2B]">Generating...</span>
            ) : (
              <img
                src={qr.pngDataUrl}
                alt={`QR code for ${source} registration`}
                className="w-full h-full object-contain"
              />
            )}
          </div>
          <p className="text-[11px] text-[#593A2B] capitalize">Placement: {source}</p>
        </div>
      </div>
    </div>
  );
}
