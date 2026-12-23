const mongoose = require("mongoose");

const variantSchema = new mongoose.Schema(
    {
        size:{type:String, trim: true},
        color: {type:String, trim: true},
        stock: {type:Number, required:true},
        price: {type:Number, min: 0}
    },
    {_id:false}
);

const productSchema = new mongoose.Schema(
    {
        name:{type:String, required: true, trim: true},
        description: {type:String, required: true, trim:true},
        shortDescription: {type:String, trim:true},
        brand:{type:String, trim: true, index: true},
        category:{type:String, trim: true, index:true},
        price:{type:Number, required:true, min:0},
        discountPrice:{type:Number, min:0},
        currency:{type:String, default:'INR',uppercase:true, trim:true},
        variants:{type:[variantSchema], default:[]},
        tags:{type:[String], default:[]},
        status:{
            type:String,
            enum:["draft","active","archieved"],
            default:"active"
        },
        isDeleted: {type:Boolean, default:false, index:true}
    },
    {timestamps:true}
);


productSchema.index({
    name:"text",
    description:"text",
    shortDescription:"text",
    brand:"text",
    tags:"text"
});

productSchema.virtual("totalStock").get(function(){
    this.variant.reduce((sum, v) => sum + (v.stock || 0), 0);
});

productSchema.set("toJSON",{virtuals:true});
productSchema.set("toObjects",{virtuals:true});

mongoose.model("Product", productSchema);
