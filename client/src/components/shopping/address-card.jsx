import { Check, MapPin, Pencil, Phone, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";

function AddressCard({
  addressInfo,
  handleDeleteAddress,
  handleEditAddress,
  setCurrentSelectedAddress,
  selectedId,
}) {
  const selected =
    Boolean(setCurrentSelectedAddress) && selectedId?._id === addressInfo?._id;

  function selectAddress() {
    if (setCurrentSelectedAddress) setCurrentSelectedAddress(addressInfo);
  }

  function handleKeyDown(event) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      selectAddress();
    }
  }

  return (
    <div
      role={setCurrentSelectedAddress ? "button" : undefined}
      tabIndex={setCurrentSelectedAddress ? 0 : undefined}
      onClick={selectAddress}
      onKeyDown={handleKeyDown}
      className={cn(
        "group relative rounded-2xl border-2 bg-white p-3.5 text-left transition-all",
        setCurrentSelectedAddress && "cursor-pointer",
        selected
          ? "border-ink bg-cream/30"
          : "border-line hover:border-ink/20"
      )}
    >
      <div className="flex items-start gap-2.5">
        <span
          className={cn(
            "mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg",
            selected ? "bg-ink text-cream" : "bg-sand text-ink"
          )}
        >
          <MapPin size={15} />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <p className="text-[10px] font-extrabold uppercase tracking-[0.12em] text-muted-foreground">
              {selected ? "Delivering here" : "Saved address"}
            </p>
            {selected && (
              <span className="inline-flex items-center gap-0.5 rounded-full bg-success/10 px-1.5 py-0.5 text-[8px] font-extrabold uppercase tracking-wide text-success">
                <Check size={8} /> Selected
              </span>
            )}
          </div>
          <p className="mt-1 line-clamp-2 text-[12px] font-bold leading-snug text-ink">
            {addressInfo?.address}
          </p>
          <p className="mt-0.5 text-[10.5px] text-muted-foreground">
            {[addressInfo?.city, addressInfo?.pincode]
              .filter(Boolean)
              .join(" · ")}
          </p>
          {addressInfo?.phone && (
            <p className="mt-1 inline-flex items-center gap-1 text-[10px] font-semibold text-muted-foreground">
              <Phone size={10} /> {addressInfo.phone}
            </p>
          )}
          {addressInfo?.notes && (
            <p className="mt-1 line-clamp-1 text-[9.5px] italic text-muted-foreground">
              “{addressInfo.notes}”
            </p>
          )}
        </div>
      </div>

      <div className="mt-2.5 flex items-center justify-end gap-1 border-t border-line/70 pt-2">
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            handleEditAddress(addressInfo);
          }}
          className="inline-flex h-7 items-center gap-1 rounded-lg px-2 text-[10px] font-bold text-muted-foreground transition-colors hover:bg-white hover:text-ink"
        >
          <Pencil size={11} /> Edit
        </button>
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            handleDeleteAddress(addressInfo);
          }}
          className="inline-flex h-7 items-center gap-1 rounded-lg px-2 text-[10px] font-bold text-muted-foreground transition-colors hover:bg-red-50 hover:text-red-600"
        >
          <Trash2 size={11} /> Remove
        </button>
      </div>
    </div>
  );
}

export default AddressCard;
