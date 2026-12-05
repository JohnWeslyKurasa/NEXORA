import api from "../utils/axios"

export const getCurrentUser = async ()=> {
    try {
        const response = await api.get("/api/me")
        console.log(response.data)
        return response.data
    }catch(error){
       
        return null
    }
}


export const deductCoins = async (data) => {
    try {
        const response = await api.post(
            "/api/auth/use-coins",
            data
        );

        console.log("Coin response:", response.data);

        return response.data;
    } catch (error) {
        console.error(
            "Coin deduction error:",
            error.response?.data || error.message
        );

        throw error;
    }
};