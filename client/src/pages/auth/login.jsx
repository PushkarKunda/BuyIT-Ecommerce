import { Link } from "react-router-dom"
import { useState } from "react"
import CommonForm from "../../components/common/form";
import { loginFormControls } from "../../config/index.jsx";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { loginUser } from "../../store/auth-slice";
import { toast } from "sonner";

const initialState = {
    email: "",
    password: ""
}

function AuthLogin() {

    const [formData, setFormData] = useState(initialState);
    const dispatch = useDispatch();
    const navigate = useNavigate();

    function onSubmit(event) {
        event.preventDefault();
        dispatch(loginUser(formData)).then((data) => {
            if (data?.payload?.success) {
                toast(data?.payload?.message);
                navigate("/shop/home");
            }
            else {
                toast.error(data?.payload?.message || "Login failed");
            }
        })


    }

    return (
        <div className="mx-auto w-full max-w-md space-y-6">
            <div className="text-center">
                <h1 className="text-3xl font-extrabold tracking-tight text-gray-900">Sign In</h1>
                <p className="mt-3 text-sm text-gray-500">
                    Don't have an account?
                    <Link className="ml-2 hover-link-glow" to="/auth/register">Register</Link>
                </p>
            </div>
            <div className="mt-6">
                <CommonForm
                    formControl={loginFormControls}
                    buttonText={'Sign In'}
                    formData={formData}
                    setFormData={setFormData}
                    onSubmit={onSubmit}
                />
            </div>
        </div>
    )
}

export default AuthLogin;