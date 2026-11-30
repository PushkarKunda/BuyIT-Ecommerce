import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Plus, X } from "lucide-react";
import { toast } from "sonner";

import { Input } from "../ui/input";
import { Textarea } from "../ui/textarea";
import { Label } from "../ui/label";
import {
  addNewAddress,
  deleteAddress,
  editaAddress,
  fetchAllAddresses,
} from "@/store/shop/address-slice";
import AddressCard from "./address-card";
import { cn } from "@/lib/utils";

const initialAddressFormData = {
  address: "",
  city: "",
  pincode: "",
  phone: "",
  notes: "",
};

function Field({ label, children, className }) {
  return (
    <div className={cn("grid gap-1.5", className)}>
      <Label className="text-[10.5px] font-bold uppercase tracking-[0.1em] text-muted-foreground">
        {label}
      </Label>
      {children}
    </div>
  );
}

function Address({ setCurrentSelectedAddress, selectedId }) {
  const [formData, setFormData] = useState(initialAddressFormData);
  const [currentEditedId, setCurrentEditedId] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { addressList, isLoading } = useSelector((state) => state.shopAddress);

  useEffect(() => {
    if (user?.id) dispatch(fetchAllAddresses(user.id));
  }, [dispatch, user?.id]);

  const showForm = formOpen || (!isLoading && addressList.length === 0);

  function resetForm() {
    setFormData(initialAddressFormData);
    setCurrentEditedId(null);
    setFormOpen(false);
  }

  function handleManageAddress(event) {
    event.preventDefault();

    if (addressList.length >= 3 && currentEditedId === null) {
      setFormData(initialAddressFormData);
      toast.error("You can save up to 3 addresses. Edit or remove one first.");
      return;
    }

    if (currentEditedId !== null) {
      dispatch(
        editaAddress({
          userId: user?.id,
          addressId: currentEditedId,
          formData,
        })
      ).then((data) => {
        if (data?.payload?.success) {
          dispatch(fetchAllAddresses(user?.id));
          resetForm();
          toast.success("Address updated");
        } else {
          toast.error(data?.payload?.message || "Could not update address");
        }
      });
      return;
    }

    dispatch(
      addNewAddress({
        ...formData,
        userId: user?.id,
      })
    ).then((data) => {
      if (data?.payload?.success) {
        dispatch(fetchAllAddresses(user?.id));
        setFormData(initialAddressFormData);
        setFormOpen(false);
        toast.success("Address added");
      } else {
        toast.error(data?.payload?.message || "Could not add address");
      }
    });
  }

  function handleDeleteAddress(getCurrentAddress) {
    dispatch(
      deleteAddress({ userId: user?.id, addressId: getCurrentAddress._id })
    ).then((data) => {
      if (data?.payload?.success) {
        dispatch(fetchAllAddresses(user?.id));
        if (selectedId?._id === getCurrentAddress._id) {
          setCurrentSelectedAddress?.(null);
        }
        toast("Address removed");
      } else {
        toast.error(data?.payload?.message || "Could not remove address");
      }
    });
  }

  function handleEditAddress(getCurrentAddress) {
    setCurrentEditedId(getCurrentAddress?._id);
    setFormData({
      address: getCurrentAddress?.address || "",
      city: getCurrentAddress?.city || "",
      pincode: getCurrentAddress?.pincode || "",
      phone: getCurrentAddress?.phone || "",
      notes: getCurrentAddress?.notes || "",
    });
    setFormOpen(true);
  }

  const isFormValid =
    formData.address.trim() !== "" &&
    formData.city.trim() !== "" &&
    formData.pincode.trim() !== "" &&
    formData.phone.trim() !== "";

  const atLimit = addressList.length >= 3 && currentEditedId === null;

  return (
    <div className="rounded-[22px] border border-line bg-white p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-[12.5px] font-extrabold text-ink">
            {addressList.length > 0
              ? "Saved addresses"
              : "Add a delivery address"}
          </p>
          <p className="mt-0.5 text-[10.5px] text-muted-foreground">
            {addressList.length > 0
              ? "Choose where this order should arrive."
              : "We’ll use this to deliver your order."}
          </p>
        </div>
        {!showForm && (
          <button
            type="button"
            onClick={() => {
              if (atLimit) {
                toast.error("You can save up to 3 addresses");
                return;
              }
              setCurrentEditedId(null);
              setFormData(initialAddressFormData);
              setFormOpen(true);
            }}
            disabled={atLimit}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-ink px-3 text-[10.5px] font-extrabold text-cream transition-colors hover:bg-ember disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Plus size={13} /> Add address
          </button>
        )}
      </div>

      {addressList.length > 0 && (
        <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
          {addressList.map((singleAddressItem) => (
            <AddressCard
              key={singleAddressItem._id}
              selectedId={selectedId}
              addressInfo={singleAddressItem}
              handleDeleteAddress={handleDeleteAddress}
              handleEditAddress={handleEditAddress}
              setCurrentSelectedAddress={setCurrentSelectedAddress}
            />
          ))}
        </div>
      )}

      {showForm && (
        <form
          onSubmit={handleManageAddress}
          className={cn(
            "mt-4 rounded-2xl border border-line bg-cream/50 p-4",
            addressList.length === 0 && "mt-4"
          )}
        >
          <div className="mb-3 flex items-center justify-between">
            <p className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-ink">
              {currentEditedId ? "Edit address" : "New address"}
            </p>
            {addressList.length > 0 && (
              <button
                type="button"
                onClick={resetForm}
                aria-label="Close address form"
                className="grid size-6 place-items-center rounded-full text-muted-foreground hover:bg-white hover:text-ink"
              >
                <X size={13} />
              </button>
            )}
          </div>

          <div className="grid gap-3">
            <Field label="Street address">
              <Input
                value={formData.address}
                onChange={(event) =>
                  setFormData({ ...formData, address: event.target.value })
                }
                placeholder="Apartment, street, area"
                className="h-10 rounded-lg border-line bg-white text-[12px]"
              />
            </Field>

            <div className="grid gap-3 sm:grid-cols-3">
              <Field label="City">
                <Input
                  value={formData.city}
                  onChange={(event) =>
                    setFormData({ ...formData, city: event.target.value })
                  }
                  placeholder="City"
                  className="h-10 rounded-lg border-line bg-white text-[12px]"
                />
              </Field>
              <Field label="Pincode">
                <Input
                  value={formData.pincode}
                  onChange={(event) =>
                    setFormData({ ...formData, pincode: event.target.value })
                  }
                  placeholder="Postal code"
                  className="h-10 rounded-lg border-line bg-white text-[12px]"
                />
              </Field>
              <Field label="Phone">
                <Input
                  value={formData.phone}
                  onChange={(event) =>
                    setFormData({ ...formData, phone: event.target.value })
                  }
                  placeholder="Contact number"
                  className="h-10 rounded-lg border-line bg-white text-[12px]"
                />
              </Field>
            </div>

            <Field label="Delivery notes (optional)">
              <Textarea
                value={formData.notes}
                onChange={(event) =>
                  setFormData({ ...formData, notes: event.target.value })
                }
                placeholder="Gate code, landmark, preferred time…"
                className="min-h-16 rounded-lg border-line bg-white text-[12px]"
              />
            </Field>
          </div>

          <button
            type="submit"
            disabled={!isFormValid}
            className="mt-3 flex h-10 w-full items-center justify-center gap-1.5 rounded-lg bg-ink text-[11px] font-extrabold text-cream transition-colors hover:bg-ember disabled:cursor-not-allowed disabled:opacity-40"
          >
            {currentEditedId ? "Save changes" : "Save address"}
          </button>
        </form>
      )}

      {addressList.length >= 3 && !showForm && (
        <p className="mt-3 text-[10px] font-semibold text-muted-foreground">
          You’ve reached the 3-address limit. Remove one to add another.
        </p>
      )}
    </div>
  );
}

export default Address;
