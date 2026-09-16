const mongoose =  require ('mongoose');
const userSchema = new mongoose.Schema(
    {
        email:{
        type:String,
        required:true,
        unique:true,
        lowercase:true,
        trim:true,
        },

        password_hash: {
            type: String,
            required: true,
        },
        role: {
            type: String,
            enum: ['STARTUP','INVESTOR','TRACE ADMIN'],
            required: true,
        },

        account_status: {
            type: String,
            enum: ['PENDING','APPROVED','REJECTED','SUSPENDED'],
            default: 'PENDING',
        },

        last_login: {
            type: Date,
        },

        reset_token: String,
        reset_token_expires: Date,
    },
    {
        timestamps: true,
    }
);

module.exports = mongoose.model("User",userSchema);
