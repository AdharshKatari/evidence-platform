import { Shield, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { useCaseContext } from "../context/CaseContext";
import type { Classification } from "../types";

const CLASSIFICATIONS: Classification[] = [
  "CONFIDENTIAL",
  "SECRET",
  "TOP SECRET",
];
const CLASS_COLORS: Record<Classification, string> = {
  CONFIDENTIAL: "#f0b400",
  SECRET: "#ff3b6b",
  "TOP SECRET": "#ff3b6b",
};

export function CreateCaseModal() {
  const { state, dispatch } = useCaseContext();
  const [name, setName] = useState("");
  const [classification, setClassification] =
    useState<Classification>("CONFIDENTIAL");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    dispatch({ type: "CREATE_CASE", name: name.trim(), classification });
    setName("");
    setClassification("CONFIDENTIAL");
  };

  return (
    <AnimatePresence>
      {state.showCreateModal && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-8"
          style={{ background: "rgba(3,5,8,0.9)" }}
          onClick={() => dispatch({ type: "SHOW_CREATE_MODAL", show: false })}
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0, y: 10 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 10 }}
            className="w-full max-w-md rounded-xl p-6"
            style={{
              background: "#0c1420",
              border: "1px solid rgba(0,229,255,0.3)",
              boxShadow: "0 0 40px rgba(0,229,255,0.15)",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <Shield className="w-5 h-5" style={{ color: "#00e5ff" }} />
                <h2
                  className="font-ev-heading text-xl tracking-widest"
                  style={{ color: "#e8edf5" }}
                >
                  NEW INVESTIGATION
                </h2>
              </div>
              <button
                type="button"
                data-ocid="create_case.close_button"
                onClick={() =>
                  dispatch({ type: "SHOW_CREATE_MODAL", show: false })
                }
                className="p-1.5 rounded transition-smooth hover:bg-[rgba(255,255,255,0.08)]"
              >
                <X className="w-4 h-4" style={{ color: "#6a8099" }} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="case-name-input"
                  className="block font-ev-mono text-[11px] uppercase tracking-widest mb-2"
                  style={{ color: "#6a8099" }}
                >
                  Case Name
                </label>
                <input
                  id="case-name-input"
                  data-ocid="create_case.name_input"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Operation Codename..."
                  className="w-full px-4 py-2.5 rounded outline-none font-ev-mono text-sm transition-smooth"
                  style={{
                    background: "rgba(255,255,255,0.04)",
                    border: "1px solid rgba(0,229,255,0.2)",
                    color: "#e8edf5",
                  }}
                />
              </div>
              <div>
                <label
                  htmlFor="case-classification"
                  className="block font-ev-mono text-[11px] uppercase tracking-widest mb-2"
                  style={{ color: "#6a8099" }}
                >
                  Classification Level
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {CLASSIFICATIONS.map((cls) => (
                    <button
                      key={cls}
                      type="button"
                      data-ocid={`create_case.classification_${cls.replace(/ /g, "_").toLowerCase()}`}
                      onClick={() => setClassification(cls)}
                      className="py-2 rounded font-ev-mono text-[10px] uppercase tracking-wider transition-smooth"
                      style={{
                        color:
                          classification === cls
                            ? CLASS_COLORS[cls]
                            : "#6a8099",
                        background:
                          classification === cls
                            ? `${CLASS_COLORS[cls]}18`
                            : "rgba(255,255,255,0.03)",
                        border: `1px solid ${classification === cls ? `${CLASS_COLORS[cls]}50` : "rgba(255,255,255,0.08)"}`,
                      }}
                    >
                      {cls}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  data-ocid="create_case.cancel_button"
                  onClick={() =>
                    dispatch({ type: "SHOW_CREATE_MODAL", show: false })
                  }
                  className="flex-1 py-2.5 rounded font-ev-heading tracking-widest text-sm transition-smooth"
                  style={{
                    background: "rgba(255,255,255,0.04)",
                    border: "1px solid rgba(255,255,255,0.08)",
                    color: "#6a8099",
                  }}
                >
                  CANCEL
                </button>
                <button
                  type="submit"
                  data-ocid="create_case.submit_button"
                  className="flex-1 py-2.5 rounded font-ev-heading tracking-widest text-sm transition-smooth"
                  style={{
                    background: name.trim()
                      ? "rgba(0,229,255,0.15)"
                      : "rgba(0,229,255,0.05)",
                    border: `1px solid ${name.trim() ? "rgba(0,229,255,0.5)" : "rgba(0,229,255,0.15)"}`,
                    color: name.trim() ? "#00e5ff" : "#6a8099",
                    boxShadow: name.trim()
                      ? "0 0 15px rgba(0,229,255,0.2)"
                      : "none",
                    cursor: name.trim() ? "pointer" : "not-allowed",
                  }}
                >
                  INITIALIZE
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
