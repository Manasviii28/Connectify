const  mongoose=require('mongoose');



const userSchema=mongoose.Schema({
    email:String,
    name:String,
    password:String,
    age:Number,
    bio:{
        type:String,
        default:""
    },
    profilePicture:{
        type:String,
        default:""
    },
    resetToken:String,
    resetTokenExpiry:Date,
    posts:[{
        type : mongoose.Schema.Types.ObjectId,
        ref: "post"
    }]
},{timestamps:true});
module.exports=mongoose.model("user",userSchema);