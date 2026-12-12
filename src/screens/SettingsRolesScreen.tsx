import React, { useState } from 'react';
import { useOms } from '../context/OmsContext';
import { StaffMember } from '../types/oms';

export function SettingsRolesScreen() {
  const { staff, settings, updateStaffRole, toggleStaffActive, updateSettings, resetDemoData } =
    useOms();

  const [gstRate, setGstRate] = useState(String(settings.gstRatePercent));
  const [kdsMins, setKdsMins] = useState(String(settings.kdsAlertMinutes));
  const [loyaltyPts, setLoyaltyPts] = useState(String(settings.loyaltyPointsPer100));
  const [packagingFee, setPackagingFee] = useState(String(settings.packagingFeeInr));
  const [heroHeadline, setHeroHeadline] = useState(settings.heroHeadline);
  const [heroBannerActive, setHeroBannerActive] = useState(settings.heroBannerActive);
  const [footerNote, setFooterNote] = useState(settings.receiptFooter);
  const [autoPrint, setAutoPrint] = useState(settings.autoPrintPosReceipt);

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({
      gstRatePercent: Math.max(0, Number(gstRate) || 5),
      kdsAlertMinutes: Math.max(2, Number(kdsMins) || 8),
      loyaltyPointsPer100: Math.max(1, Number(loyaltyPts) || 10),
      packagingFeeInr: Math.max(0, Number(packagingFee) || 30),
      heroHeadline: heroHeadline.trim(),
      heroBannerActive,
      receiptFooter: footerNote.trim(),
      autoPrintPosReceipt: autoPrint,
    });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
      {/* Staff & Role Access Table */}
      <section className="lg:col-span-7 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant/60 shadow-sm overflow-hidden">
        <div className="px-gutter-xl py-gutter-lg bg-light-surface-container-low border-b border-light-outline-variant/60">
          <h2 className="font-title text-title-lg text-light-on-surface">Staff &amp; Role Access</h2>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Configure operational permissions across Renukoot Flagship &amp; regional counters
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-light-surface-container-low/60 border-b border-light-outline-variant/50">
              <tr>
                <th className="px-gutter-lg py-gutter-md font-label text-label-md text-light-on-surface-variant">
                  Team Member
                </th>
                <th className="px-gutter-lg py-gutter-md font-label text-label-md text-light-on-surface-variant">
                  Assigned Outlet
                </th>
                <th className="px-gutter-lg py-gutter-md font-label text-label-md text-light-on-surface-variant">
                  Role
                </th>
                <th className="px-gutter-lg py-gutter-md font-label text-label-md text-light-on-surface-variant text-right">
                  Access
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant/40">
              {staff.map((member) => (
                <tr key={member.id} className="hover:bg-light-surface-bright">
                  <td className="px-gutter-lg py-gutter-md">
                    <p className="font-title text-title-md text-light-on-surface">{member.name}</p>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      {member.email}
                    </p>
                  </td>
                  <td className="px-gutter-lg py-gutter-md font-body text-body-sm text-light-on-surface-variant">
                    {member.outletName}
                  </td>
                  <td className="px-gutter-lg py-gutter-md">
                    <select
                      value={member.role}
                      disabled={member.role === 'Store Owner'}
                      onChange={(e) =>
                        updateStaffRole(member.id, e.target.value as StaffMember['role'])
                      }
                      aria-label={`Role for ${member.name}`}
                      className="px-gutter-sm py-gutter-xs rounded-md border border-light-outline-variant bg-light-surface-bright font-label text-label-sm disabled:opacity-70"
                    >
                      <option value="Store Owner">Store Owner</option>
                      <option value="Outlet Manager">Outlet Manager</option>
                      <option value="Kitchen Lead">Kitchen Lead</option>
                      <option value="POS Cashier">POS Cashier</option>
                    </select>
                  </td>
                  <td className="px-gutter-lg py-gutter-md text-right">
                    <button
                      type="button"
                      disabled={member.role === 'Store Owner'}
                      onClick={() => toggleStaffActive(member.id)}
                      className={`px-gutter-md py-gutter-xs rounded-full font-label text-label-sm disabled:opacity-50 ${
                        member.active
                          ? 'bg-success-container text-on-success-container'
                          : 'bg-light-surface-container text-light-on-surface-variant'
                      }`}
                    >
                      {member.active ? 'Active' : 'Suspended'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Store & Storefront Configuration */}
      <section className="lg:col-span-5 flex flex-col gap-gutter-lg">
        <form
          onSubmit={handleSaveSettings}
          className="rounded-lg bg-light-surface-container-lowest p-gutter-xl border border-light-outline-variant/60 shadow-sm flex flex-col gap-gutter-md"
        >
          <h2 className="font-title text-title-lg text-light-on-surface">
            Storefront Hero, Tax &amp; Packaging Rules
          </h2>

          <div>
            <label className="block font-label text-label-md mb-1">
              Home Page Hero Banner Headline
            </label>
            <input
              type="text"
              value={heroHeadline}
              onChange={(e) => setHeroHeadline(e.target.value)}
              className="w-full px-gutter-md py-gutter-sm rounded-md border border-light-outline-variant bg-light-surface-bright font-body text-body-md"
            />
          </div>

          <label className="flex items-center gap-gutter-sm cursor-pointer">
            <input
              type="checkbox"
              checked={heroBannerActive}
              onChange={(e) => setHeroBannerActive(e.target.checked)}
              className="w-4 h-4 accent-light-primary"
            />
            <span className="font-body text-body-md text-light-on-surface">
              Show Full-Width Signature Feast Banner on Home Page (#home)
            </span>
          </label>

          <div className="grid grid-cols-2 gap-gutter-md">
            <div>
              <label className="block font-label text-label-md mb-1">GST Rate (%)</label>
              <input
                type="number"
                min={0}
                max={28}
                value={gstRate}
                onChange={(e) => setGstRate(e.target.value)}
                className="w-full px-gutter-md py-gutter-sm rounded-md border border-light-outline-variant bg-light-surface-bright font-mono text-mono-md tabular-nums"
              />
            </div>
            <div>
              <label className="block font-label text-label-md mb-1">Dry-Ice Packaging (₹)</label>
              <input
                type="number"
                min={0}
                max={200}
                value={packagingFee}
                onChange={(e) => setPackagingFee(e.target.value)}
                className="w-full px-gutter-md py-gutter-sm rounded-md border border-light-outline-variant bg-light-surface-bright font-mono text-mono-md tabular-nums"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-gutter-md">
            <div>
              <label className="block font-label text-label-md mb-1">KDS SLA Alert (mins)</label>
              <input
                type="number"
                min={2}
                max={30}
                value={kdsMins}
                onChange={(e) => setKdsMins(e.target.value)}
                className="w-full px-gutter-md py-gutter-sm rounded-md border border-light-outline-variant bg-light-surface-bright font-mono text-mono-md tabular-nums"
              />
            </div>
            <div>
              <label className="block font-label text-label-md mb-1">
                Scoop Points / ₹100
              </label>
              <input
                type="number"
                min={1}
                max={50}
                value={loyaltyPts}
                onChange={(e) => setLoyaltyPts(e.target.value)}
                className="w-full px-gutter-md py-gutter-sm rounded-md border border-light-outline-variant bg-light-surface-bright font-mono text-mono-md tabular-nums"
              />
            </div>
          </div>

          <div>
            <label className="block font-label text-label-md mb-1">POS Receipt Footer</label>
            <input
              type="text"
              value={footerNote}
              onChange={(e) => setFooterNote(e.target.value)}
              className="w-full px-gutter-md py-gutter-sm rounded-md border border-light-outline-variant bg-light-surface-bright font-body text-body-md"
            />
          </div>

          <label className="flex items-center gap-gutter-sm cursor-pointer py-1">
            <input
              type="checkbox"
              checked={autoPrint}
              onChange={(e) => setAutoPrint(e.target.checked)}
              className="w-4 h-4 accent-light-primary"
            />
            <span className="font-body text-body-md text-light-on-surface">
              Auto-print kitchen ticket on Walk-in POS checkout
            </span>
          </label>

          <button
            type="submit"
            className="w-full py-gutter-sm px-gutter-lg rounded-full bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container transition-colors"
          >
            Save Storefront &amp; POS Config
          </button>
        </form>

        <div className="rounded-lg bg-light-surface-container-low p-gutter-xl border border-light-outline-variant/60 flex items-center justify-between gap-gutter-md">
          <div>
            <h3 className="font-title text-title-md text-light-on-surface">Restore Storefront Baseline</h3>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Reset all 50 items, bulk bookings, and metrics to default sync state
            </p>
          </div>
          <button
            type="button"
            onClick={resetDemoData}
            className="px-gutter-lg py-gutter-sm rounded-full border border-light-error text-light-error font-label text-label-md hover:bg-light-error-container/40 whitespace-nowrap shrink-0"
          >
            Reset Data
          </button>
        </div>
      </section>
    </div>
  );
}
