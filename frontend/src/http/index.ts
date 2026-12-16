import axios from 'axios'

const API=axios.create({
    baseURL:"https://ecommerce-project-ryms.onrender.com/",
    headers:{
        "Content-Type":'application/json',
        "Accept":"application/json"
    }
})

const APIAuthenticate=axios.create({
    baseURL:"https://ecommerce-project-ryms.onrender.com/",
    headers:{
        "Content-Type":'application/json',
        "Accept":"application/json",
        "Authorization":localStorage.getItem("token")
    }
})
export  {
    API,
    APIAuthenticate
}