import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { apiClient } from "@/lib/api/client";
import {
  Loader2,
  Search,
  Save,
  Check,
  AlertCircle,
  Plus,
  Trash2,
  X,
  Layers,
  MapPin,
} from "lucide-react";

const Route = createFileRoute("/admin/shipping")({
  component: AdminShipping,
});

const ZONE_LABELS = {
  local: { label: "Local (Alger)", color: "bg-emerald-100 text-emerald-700 border-emerald-200" },
  near: { label: "Near (Centre)", color: "bg-blue-100 text-blue-700 border-blue-200" },
  north: { label: "North", color: "bg-indigo-100 text-indigo-700 border-indigo-200" },
  south: { label: "South", color: "bg-orange-100 text-orange-700 border-orange-200" },
};

function AdminShipping() {
  const [rates, setRates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [updatingId, setUpdatingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [editedCosts, setEditedCosts] = useState({});
  const [editedZones, setEditedZones] = useState({});
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const [addModalOpen, setAddModalOpen] = useState(false);
  const [newCode, setNewCode] = useState("");
  const [newName, setNewName] = useState("");
  const [newCost, setNewCost] = useState("500");
  const [newZone, setNewZone] = useState("north");
  const [addError, setAddError] = useState("");
  const [addSaving, setAddSaving] = useState(false);

  const [bulkModalOpen, setBulkModalOpen] = useState(false);
  const [bulkZone, setBulkZone] = useState("north");
  const [bulkCost, setBulkCost] = useState("");
  const [bulkSaving, setBulkSaving] = useState(false);

  const showSuccess = (msg) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(""), 3500);
  };
  const showError = (msg) => {
    setErrorMsg(msg);
    setTimeout(() => setErrorMsg(""), 4000);
  };

  const fetchRates = async () => {
    try {
      const data = await apiClient.get("/shipping");
      setRates(data);
      const costs = {};
      const zones = {};
      data.forEach((r) => {
        costs[r._id] = r.shippingCost;
        zones[r._id] = r.zone || "north";
      });
      setEditedCosts(costs);
      setEditedZones(zones);
    } catch (err) {
      console.error("Failed to fetch shipping settings:", err);
      showError("Failed to load shipping rates.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRates();
  }, []);

  const handleCostChange = (id, val) => setEditedCosts({ ...editedCosts, [id]: val });
  const handleZoneChange = (id, val) => setEditedZones({ ...editedZones, [id]: val });

  const handleSaveRate = async (rate) => {
    const cost = editedCosts[rate._id];
    const zone = editedZones[rate._id];
    if (cost === undefined || cost === "" || isNaN(cost) || cost < 0) {
      showError("Please enter a valid shipping cost.");
      return;
    }
    setUpdatingId(rate._id);
    setErrorMsg("");
    try {
      await apiClient.put(`/shipping/${rate._id}`, { shippingCost: Number(cost), zone });
      showSuccess(`Updated shipping for ${rate.name.split(" - ")[1] || rate.name}!`);
      fetchRates();
    } catch (err) {
      showError(err.message || "Failed to update shipping cost.");
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDeleteRate = async (rate) => {
    if (!confirm(`Delete wilaya "${rate.name}"? This cannot be undone.`)) return;
    setDeletingId(rate._id);
    try {
      await apiClient.delete(`/shipping/${rate._id}`);
      showSuccess(`Deleted wilaya "${rate.name}".`);
      fetchRates();
    } catch (err) {
      showError(err.message || "Failed to delete wilaya.");
    } finally {
      setDeletingId(null);
    }
  };

  const handleAddWilaya = async (e) => {
    e.preventDefault();
    setAddError("");
    if (!newCode.trim() || !newName.trim()) {
      setAddError("Code and name are required.");
      return;
    }
    setAddSaving(true);
    try {
      await apiClient.post("/shipping", {
        wilayaCode: newCode.trim(),
        name: newName.trim(),
        shippingCost: Number(newCost) || 500,
        zone: newZone,
      });
      setAddModalOpen(false);
      setNewCode("");
      setNewName("");
      setNewCost("500");
      setNewZone("north");
      showSuccess(`Wilaya "${newName}" added!`);
      fetchRates();
    } catch (err) {
      setAddError(err.message || "Failed to add wilaya.");
    } finally {
      setAddSaving(false);
    }
  };

  const handleBulkUpdate = async (e) => {
    e.preventDefault();
    if (!bulkCost || isNaN(bulkCost) || Number(bulkCost) < 0) {
      showError("Please enter a valid cost.");
      return;
    }
    setBulkSaving(true);
    try {
      const res = await apiClient.put("/shipping/bulk-zone", {
        zone: bulkZone,
        shippingCost: Number(bulkCost),
      });
      setBulkModalOpen(false);
      setBulkCost("");
      showSuccess(res.message || "Bulk update complete!");
      fetchRates();
    } catch (err) {
      showError(err.message || "Bulk update failed.");
    } finally {
      setBulkSaving(false);
    }
  };

  const filteredRates = rates.filter(
    (r) => r.name.toLowerCase().includes(search.toLowerCase()) || r.wilayaCode.includes(search),
  );

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-navy">Shipping Settings</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Configure Cash on Delivery fees for all Algerian Wilayas. Add new Wilayas or do bulk
            zone pricing.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setBulkModalOpen(true)}
            className="border text-sm font-semibold rounded-full px-4 py-2.5 flex items-center gap-2 cursor-pointer transition hover:bg-slate-50"
          >
            <Layers className="w-4 h-4" /> Bulk Zone Update
          </button>
          <button
            onClick={() => setAddModalOpen(true)}
            className="bg-primary hover:bg-primary/95 text-primary-foreground text-sm font-semibold rounded-full px-5 py-2.5 flex items-center gap-2 cursor-pointer transition shadow-md shadow-primary/10"
          >
            <Plus className="w-4 h-4" /> Add Wilaya
          </button>
        </div>
      </div>

      {}
      {successMsg && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm px-4 py-3 rounded-xl flex items-center gap-2.5">
          <Check className="w-5 h-5 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}
      {errorMsg && (
        <div className="bg-destructive/10 border border-destructive/20 text-destructive text-sm px-4 py-3 rounded-xl flex items-center gap-2.5">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {}
      <div className="bg-white border rounded-3xl p-4 flex flex-col sm:flex-row gap-4 items-center justify-between shadow-sm">
        <div className="relative w-full sm:max-w-xs bg-muted/40 rounded-full border px-4 py-2.5 flex items-center">
          <Search className="w-4 h-4 text-muted-foreground mr-2 shrink-0" />
          <input
            type="text"
            placeholder="Search Wilaya (e.g. Béjaïa)..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="bg-transparent border-0 outline-none w-full text-sm placeholder:text-muted-foreground"
          />
        </div>
        <div className="text-xs text-muted-foreground font-semibold">
          Showing {filteredRates.length} of {rates.length} Wilayas
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      ) : (
        <div className="bg-white border rounded-3xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b text-xs uppercase tracking-wider text-muted-foreground font-bold bg-slate-50/50">
                  <th className="p-4 w-24">Code</th>
                  <th className="p-4">Wilaya Name</th>
                  <th className="p-4 w-40">Zone</th>
                  <th className="p-4 w-52">Shipping Cost (DA)</th>
                  <th className="p-4 text-center w-28">Save</th>
                  <th className="p-4 text-center w-20">Delete</th>
                </tr>
              </thead>
              <tbody className="divide-y text-sm">
                {filteredRates.map((rate) => {
                  const hasChanged =
                    editedCosts[rate._id] !== rate.shippingCost ||
                    editedZones[rate._id] !== (rate.zone || "north");
                  const zoneInfo = ZONE_LABELS[editedZones[rate._id]] || ZONE_LABELS.north;
                  return (
                    <tr key={rate._id} className="hover:bg-slate-50/50">
                      <td className="p-4 font-bold text-navy font-mono">{rate.wilayaCode}</td>
                      <td className="p-4 font-semibold text-slate-800">
                        {rate.name.includes(" - ") ? rate.name.split(" - ")[1] : rate.name}
                      </td>
                      <td className="p-4">
                        <select
                          value={editedZones[rate._id] || "north"}
                          onChange={(e) => handleZoneChange(rate._id, e.target.value)}
                          className={`text-xs font-bold px-2.5 py-1.5 rounded-lg border outline-none cursor-pointer ${zoneInfo.color}`}
                        >
                          {Object.entries(ZONE_LABELS).map(([z, info]) => (
                            <option key={z} value={z}>
                              {info.label}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="p-4">
                        <div className="relative flex items-center max-w-[160px]">
                          <input
                            type="number"
                            min="0"
                            value={editedCosts[rate._id] ?? ""}
                            onChange={(e) => handleCostChange(rate._id, e.target.value)}
                            className="w-full pl-4 pr-10 py-2 bg-muted/40 border border-border rounded-xl text-sm outline-none focus:border-primary transition font-semibold"
                          />
                          <span className="absolute right-3 text-xs text-muted-foreground font-semibold">
                            DA
                          </span>
                        </div>
                      </td>
                      <td className="p-4 text-center">
                        <button
                          onClick={() => handleSaveRate(rate)}
                          disabled={updatingId === rate._id || !hasChanged}
                          className={`p-2 border rounded-xl transition cursor-pointer flex items-center justify-center mx-auto ${
                            hasChanged
                              ? "bg-primary/10 border-primary/20 text-primary hover:bg-primary hover:text-white"
                              : "border-slate-200 text-slate-400 opacity-60 cursor-not-allowed"
                          }`}
                        >
                          {updatingId === rate._id ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <Save className="w-4 h-4" />
                          )}
                        </button>
                      </td>
                      <td className="p-4 text-center">
                        <button
                          onClick={() => handleDeleteRate(rate)}
                          disabled={deletingId === rate._id}
                          className="p-2 border rounded-xl hover:bg-rose-50 text-slate-400 hover:text-rose-600 transition cursor-pointer flex items-center justify-center mx-auto"
                        >
                          {deletingId === rate._id ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <Trash2 className="w-4 h-4" />
                          )}
                        </button>
                      </td>
                    </tr>
                  );
                })}
                {filteredRates.length === 0 && (
                  <tr>
                    <td colSpan={6} className="text-center py-20 text-muted-foreground font-medium">
                      No matching Wilayas found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {}
      {addModalOpen && (
        <div className="fixed inset-0 bg-navy/40 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-md w-full border shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between px-6 py-4 border-b">
              <h3 className="font-bold text-navy text-base flex items-center gap-2">
                <MapPin className="w-5 h-5 text-primary" /> Add New Wilaya
              </h3>
              <button
                onClick={() => setAddModalOpen(false)}
                className="p-1.5 border rounded-full hover:bg-slate-100 cursor-pointer transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleAddWilaya} className="p-6 space-y-4">
              {addError && (
                <div className="bg-destructive/10 border border-destructive/20 text-destructive text-sm px-4 py-3 rounded-xl">
                  {addError}
                </div>
              )}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-muted-foreground uppercase block mb-1">
                    Wilaya Code *
                  </label>
                  <input
                    type="text"
                    required
                    value={newCode}
                    onChange={(e) => setNewCode(e.target.value)}
                    className="w-full px-4 py-2.5 bg-muted/40 border border-border rounded-xl text-sm outline-none focus:border-primary transition"
                    placeholder="e.g. 59"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-muted-foreground uppercase block mb-1">
                    Zone *
                  </label>
                  <select
                    value={newZone}
                    onChange={(e) => setNewZone(e.target.value)}
                    className="w-full px-4 py-2.5 bg-muted/40 border border-border rounded-xl text-sm outline-none focus:border-primary transition"
                  >
                    {Object.entries(ZONE_LABELS).map(([z, info]) => (
                      <option key={z} value={z}>
                        {info.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold text-muted-foreground uppercase block mb-1">
                  Wilaya Name *
                </label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full px-4 py-2.5 bg-muted/40 border border-border rounded-xl text-sm outline-none focus:border-primary transition"
                  placeholder="e.g. 59 - Nouvelle Wilaya"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-muted-foreground uppercase block mb-1">
                  Shipping Cost (DA)
                </label>
                <input
                  type="number"
                  min="0"
                  value={newCost}
                  onChange={(e) => setNewCost(e.target.value)}
                  className="w-full px-4 py-2.5 bg-muted/40 border border-border rounded-xl text-sm outline-none focus:border-primary transition"
                  placeholder="e.g. 500"
                />
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setAddModalOpen(false)}
                  className="px-5 py-2.5 border rounded-full text-sm font-semibold hover:bg-slate-50 cursor-pointer transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={addSaving}
                  className="bg-primary text-white px-6 py-2.5 rounded-full text-sm font-bold flex items-center gap-2 cursor-pointer hover:bg-primary/95 transition"
                >
                  {addSaving ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Plus className="w-4 h-4" />
                  )}
                  Add Wilaya
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {}
      {bulkModalOpen && (
        <div className="fixed inset-0 bg-navy/40 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-md w-full border shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between px-6 py-4 border-b">
              <h3 className="font-bold text-navy text-base flex items-center gap-2">
                <Layers className="w-5 h-5 text-primary" /> Bulk Zone Price Update
              </h3>
              <button
                onClick={() => setBulkModalOpen(false)}
                className="p-1.5 border rounded-full hover:bg-slate-100 cursor-pointer transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleBulkUpdate} className="p-6 space-y-4">
              <p className="text-sm text-muted-foreground">
                Set a single shipping price for all Wilayas in a zone at once.
              </p>
              <div>
                <label className="text-xs font-semibold text-muted-foreground uppercase block mb-1">
                  Zone to Update
                </label>
                <select
                  value={bulkZone}
                  onChange={(e) => setBulkZone(e.target.value)}
                  className="w-full px-4 py-2.5 bg-muted/40 border border-border rounded-xl text-sm outline-none focus:border-primary transition"
                >
                  {Object.entries(ZONE_LABELS).map(([z, info]) => (
                    <option key={z} value={z}>
                      {info.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-muted-foreground uppercase block mb-1">
                  New Shipping Cost (DA)
                </label>
                <input
                  type="number"
                  min="0"
                  required
                  value={bulkCost}
                  onChange={(e) => setBulkCost(e.target.value)}
                  className="w-full px-4 py-2.5 bg-muted/40 border border-border rounded-xl text-sm outline-none focus:border-primary transition"
                  placeholder="e.g. 600"
                />
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setBulkModalOpen(false)}
                  className="px-5 py-2.5 border rounded-full text-sm font-semibold hover:bg-slate-50 cursor-pointer transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={bulkSaving}
                  className="bg-primary text-white px-6 py-2.5 rounded-full text-sm font-bold flex items-center gap-2 cursor-pointer hover:bg-primary/95 transition"
                >
                  {bulkSaving ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Save className="w-4 h-4" />
                  )}
                  Apply to All {bulkZone} Wilayas
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export { Route };
