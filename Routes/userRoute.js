
const express = require("express");
const { randomUUID } = require("crypto");
const { readUsers, writeUsers } = require("../Utils/storage");

const userRouter = express.Router();

// CREATE USER
userRouter.post("/create", async (req, res, next) => {
    try {
        const { name, email, age } = req.body ?? {};

        if (!name || typeof name !== "string" || name.trim().length < 2) {
            return res.status(400).json({
                success: false,
                error: { message: "Name must contain at least 2 characters" }
            });
        }

        if (!email || typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            return res.status(400).json({
                success: false,
                error: { message: "Please provide a valid email" }
            });
        }

        if (age !== undefined && (typeof age !== "number" || !Number.isFinite(age) || age < 0)) {
            return res.status(400).json({
                success: false,
                error: { message: "Age must be a valid non-negative number" }
            });
        }

        const users = await readUsers();
        const normalizedEmail = email.trim().toLowerCase();

        if (users.some((user) => user.email.toLowerCase() === normalizedEmail)) {
            return res.status(409).json({
                success: false,
                error: { message: "Email already exists" }
            });
        }

        const now = new Date().toISOString();
        const newUser = {
            id: randomUUID(),
            name: name.trim(),
            email: normalizedEmail,
            ...(age !== undefined && { age }),
            createdAt: now,
            updatedAt: now
        };

        users.push(newUser);
        await writeUsers(users);

        res.status(201).json({
            success: true,
            message: "User created successfully",
            data: newUser
        });

    } catch (error) {
        next(error);
    }
});

// READ ALL USERS
userRouter.get("/read", async (req, res, next) => {
    try {
        const users = await readUsers();

        res.status(200).json({
            success: true,
            count: users.length,
            data: users
        });

    } catch (error) {
        next(error);
    }
});

// READ USER BY ID
userRouter.get("/read/:id", async (req, res, next) => {
    try {
        const users = await readUsers();

        const user = users.find(
            (user) => user.id === req.params.id
        );

        if (!user) {
            return res.status(404).json({
                success: false,
                error: { message: "User not found" }
            });
        }

        res.status(200).json({
            success: true,
            data: user
        });

    } catch (error) {
        next(error);
    }
});

// UPDATE USER
userRouter.patch("/update/:id", async (req, res, next) => {
    try {
        const { name, email, age } = req.body;
        const users = await readUsers();

        const index = users.findIndex(
            (user) => user.id === req.params.id
        );

        if (index === -1) {
            return res.status(404).json({
                success: false,
                error: { message: "User not found" }
            });
        }

        if (name !== undefined && (typeof name !== "string" || name.trim().length < 2)) {
            return res.status(400).json({
                success: false,
                error: { message: "Name must contain at least 2 characters" }
            });
        }

        if (email !== undefined && (
            typeof email !== "string" ||
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
        )) {
            return res.status(400).json({
                success: false,
                error: { message: "Please provide a valid email" }
            });
        }

        if (age !== undefined && (typeof age !== "number" || !Number.isFinite(age) || age < 0)) {
            return res.status(400).json({
                success: false,
                error: { message: "Age must be a valid non-negative number" }
            });
        }

        const normalizedEmail = email?.trim().toLowerCase();

        if (normalizedEmail) {
            const emailExists = users.some(
                (user, i) => i !== index && user.email.toLowerCase() === normalizedEmail
            );

            if (emailExists) {
                return res.status(409).json({
                    success: false,
                    error: { message: "Email already exists" }
                });
            }
        }

        const updatedUser = {
            ...users[index],
            ...(name !== undefined && { name: name.trim() }),
            ...(normalizedEmail && { email: normalizedEmail }),
            ...(age !== undefined && { age }),
            updatedAt: new Date().toISOString()
        };

        users[index] = updatedUser;
        await writeUsers(users);

        res.status(200).json({
            success: true,
            message: "User updated successfully",
            data: updatedUser
        });

    } catch (error) {
        next(error);
    }
});

// DELETE USER
userRouter.delete("/delete/:id", async (req, res, next) => {
    try {
        const users = await readUsers();

        const index = users.findIndex(
            (user) => user.id === req.params.id
        );

        if (index === -1) {
            return res.status(404).json({
                success: false,
                error: { message: "User not found" }
            });
        }

        const deletedUser = users.splice(index, 1)[0];

        await writeUsers(users);

        res.status(200).json({
            success: true,
            message: "User deleted successfully",
            data: deletedUser
        });

    } catch (error) {
        next(error);
    }
});

module.exports = userRouter;
