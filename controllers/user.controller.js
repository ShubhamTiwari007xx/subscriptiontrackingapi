import { User } from "../models/user.model.js";
export const  getUsers = async (req, res) => {
    try{

        const users = await User.find();
        res.status(200).json(users);

    }catch(err){           
        res.status(500).json({error: err.message, message : "Internal server error"})   
    }
}


export const getUserById = async (req, res) => {    
     try{

        const users = await User.findById(req.params.id).select("-password");
        if(!users){
            return res.status(404).json({message : "User not found"})
        }
          res.status(200).json(users);
    }catch(err){           
        res.status(500).json({message : "Internal server error"})   
    }
}

