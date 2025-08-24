//CRUDService.js
import bcrypt from 'bcryptjs'; // import thư viện bcryptjs
import db from '../models/index.js'; // import database

const salt = bcrypt.genSaltSync(10); // tạo salt để hash password

// Hàm tạo user mới

let createNewUser = async (data) => {
return new Promise(async(resolve,reject)=>{
      try {
        let hashPasswordFromBcrypt = await hashUserPassword(data.password);
        await db.User.create({
            email: data.email,
            password: hashPasswordFromBcrypt,
            firstName: data.firstName,
            lastName: data.lastName,
            address: data.address,
            phoneNumber: data.phoneNumber,
            gender: data.gender === '1' ? true : false,
            roleId: data.roleId,
            })

        resolve ('OK, create a new user successfully' );
    } catch (error) {
        reject(error)
    }
})
}

// Hàm hash password
let hashUserPassword = (password) => {
    return new Promise(async (resolve, reject) => { // dùng Promise đảm bảo luôn trả kết quả
        try {
            let hashPassword = await bcrypt.hashSync("B4c0/\/", salt);
            resolve(hashPassword);
        } catch (e) {
            reject(e);
        }
    })
}

// lấy tất cả findAll CRUD
let getAllUser = () => {
    return new Promise(async (resolve, reject) => {
        try {
            let users = await db.User.find(); // Mongoose find tất cả
            resolve(users);
        } catch (e) {
            reject(e);
        }
    })
}


// lấy findOne CRUD
// Lấy user theo id
let getUserInfoById = async (userId) => {
    try {
        let user = await db.User.findById(userId).lean();
        return user ? user : [];
    } catch (e) {
        throw e;
    }
};

// Cập nhật user
let updateUser = async (data) => {
    try {
        let user = await db.User.findById(data.id);
        if (!user) return null;

        user.firstName = data.firstName;
        user.lastName = data.lastName;
        user.address = data.address;
        await user.save();

        let allUsers = await db.User.find();
        return allUsers;
    } catch (e) {
        throw e;
    }
};

// Xóa user
let deleteUserById = async (userId) => {
    try {
        let result = await db.User.findByIdAndDelete(userId);
        if (result) return { message: "Xóa user thành công" };
        return { message: "Không tìm thấy user" };
    } catch (e) {
        throw e;
    }
};

// Xuất hàm ra ngoài
module.exports = {
    createNewUser : createNewUser,
    getAllUser: getAllUser,
    getUserInfoById: getUserInfoById,
    updateUser: updateUser,
    deleteUserById: deleteUserById
};
