const  mongoose=require('mongoose');


const postSchema=mongoose.Schema({
    content:String,
    postImage:{
        type:String,
        default:""
    },
    users:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"user"
    },
    likes:[{
        type:mongoose.Schema.Types.ObjectId,
        ref:"user"
    }]
},{timestamps:true});
module.exports=mongoose.model("post",postSchema);