import { Input} from "../ui/input";
import { Label } from "../ui/label";
import { Textarea } from "../ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";
import { Button } from "../ui/button";

function CommonForm({formControl, formData, setFormData, onSubmit, buttonText}) {

    function renderInputByComponentType(controlItem) {
        let element = null;
        const value = formData[controlItem.name] || "";


        switch (controlItem.componentType) {
            case "input":
                element = (
                <Input
                    name={controlItem.name}
                    type={controlItem.type}
                    placeholder={controlItem.placeholder}
                    id={controlItem.name}
                    value={value}
                    className="rounded-xl border-gray-200 focus-visible:ring-[#e94560]"
                    onChange={(event) => setFormData({
                        ...formData,
                        [controlItem.name]: event.target.value,
                    })}
                />
                );
                break;
            case "textarea":
                element = (
                    <Textarea
                        name={controlItem.name}
                        placeholder={controlItem.placeholder}
                        id={controlItem.name}
                        value={value}
                        className="rounded-xl border-gray-200 focus-visible:ring-[#e94560]"
                        onChange={(event) => setFormData({
                            ...formData,
                            [controlItem.name]: event.target.value,
                        })}
                    />
                );
                break;
            case "select":
                element = (
                    <Select onValueChange={(value) => setFormData({
                        ...formData,
                        [controlItem.name]: value,
                    })} value={value}>
                        <SelectTrigger className="w-full rounded-xl border-gray-200 focus:ring-[#e94560]">
                            <SelectValue placeholder={controlItem.placeholder} />
                        </SelectTrigger>
                        <SelectContent className="rounded-xl">
                            {
                                controlItem.options &&
                                    controlItem.options.length > 0 ?
                                    controlItem.options.map(optionItem => <SelectItem key={optionItem.id} value={optionItem.id}>{optionItem.label}</SelectItem>) : null
                            }
                        </SelectContent>
                    </Select>
                );
                break;
            default:
                element = (
                <Input
                    name={controlItem.name}
                    type={controlItem.type}
                    placeholder={controlItem.placeholder}
                    id={controlItem.name}
                    value={value}
                    className="rounded-xl border-gray-200 focus-visible:ring-[#e94560]"
                    onChange={(event) => setFormData({
                        ...formData,
                        [controlItem.name]: event.target.value,
                    })}
                />
                );
                break;
            
        }
        return element;
    }
    return (
        <form onSubmit={onSubmit}>
            <div className="flex flex-col gap-4">
                {
                    formControl.map(controlItem => <div className="grid w-full gap-2" key={controlItem.name}>
                        <Label className="mb-1 text-sm font-semibold text-gray-700">{controlItem.label}</Label>
                        {
                            renderInputByComponentType(controlItem)
                        }
                    </div>)
                }
            </div>
            <Button 
                type="submit" 
                className="mt-6 w-full rounded-xl py-6 font-semibold text-white shadow-lg transition-all duration-200"
                style={{
                  background: "linear-gradient(135deg, #1a1a2e, #0f3460)",
                  cursor: "pointer",
                  boxShadow: "0 4px 14px rgba(15,52,96,0.35)",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = "translateY(-1px)";
                  e.currentTarget.style.boxShadow = "0 6px 20px rgba(15,52,96,0.5)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "translateY(0)";
                  e.currentTarget.style.boxShadow = "0 4px 14px rgba(15,52,96,0.35)";
                }}
            >
                {buttonText || "Submit"}
            </Button>
        </form>
    )
}

export default CommonForm;