const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const axios = require('axios');
const mongoose = require('mongoose');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

const Guild = require('../../discord-bot/src/models/Guild');
const User = require('../../discord-bot/src/models/User');

const DISCORD_CLIENT_ID = process.env.DISCORD_CLIENT_ID;
const DISCORD_CLIENT_SECRET = process.env.DISCORD_CLIENT_SECRET;
const REDIRECT_URI = process.env.REDIRECT_URI || 'http://localhost:3000/auth/callback';

const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    
    if (!token) return res.sendStatus(401);
    
    jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
        if (err) return res.sendStatus(403);
        req.user = user;
        next();
    });
};

app.get('/auth/discord', (req, res) => {
    const scope = 'identify guilds';
    const url = `https://discord.com/api/oauth2/authorize?client_id=${DISCORD_CLIENT_ID}&redirect_uri=${encodeURIComponent(REDIRECT_URI)}&response_type=code&scope=${encodeURIComponent(scope)}`;
    res.redirect(url);
});

app.get('/auth/callback', async (req, res) => {
    const code = req.query.code;
    
    try {
        const tokenResponse = await axios.post('https://discord.com/api/oauth2/token', 
            new URLSearchParams({
                client_id: DISCORD_CLIENT_ID,
                client_secret: DISCORD_CLIENT_SECRET,
                grant_type: 'authorization_code',
                code: code,
                redirect_uri: REDIRECT_URI
            }), {
                headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
            }
        );
        
        const accessToken = tokenResponse.data.access_token;
        
        const userResponse = await axios.get('https://discord.com/api/users/@me', {
            headers: { Authorization: `Bearer ${accessToken}` }
        });
        
        const discordUser = userResponse.data;
        
        const guildsResponse = await axios.get('https://discord.com/api/users/@me/guilds', {
            headers: { Authorization: `Bearer ${accessToken}` }
        });
        
        const userGuilds = guildsResponse.data;
        
        const adminGuilds = userGuilds.filter(g => (g.permissions & 0x8) === 0x8);
        const botGuilds = await Guild.find({ 
            guildId: { $in: adminGuilds.map(g => g.id) },
            authorized: true
        });
        
        await User.findOneAndUpdate(
            { userId: discordUser.id },
            {
                username: discordUser.username,
                allowedGuilds: botGuilds.map(g => g.guildId),
                isAdmin: discordUser.id === process.env.BOT_OWNER_ID
            },
            { upsert: true }
        );
        
        const token = jwt.sign(
            { 
                userId: discordUser.id, 
                username: discordUser.username,
                avatar: discordUser.avatar,
                guilds: botGuilds.map(g => g.guildId)
            },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );
        
        res.redirect(`${process.env.FRONTEND_URL}/auth?token=${token}`);
        
    } catch (error) {
        console.error('Auth error:', error);
        res.status(500).json({ error: 'Authentication failed' });
    }
});

app.get('/api/guilds', authenticateToken, async (req, res) => {
    try {
        const guilds = await Guild.find({ 
            guildId: { $in: req.user.guilds },
            authorized: true
        }).select('guildId guildName');
        
        res.json(guilds);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.get('/api/guilds/:guildId', authenticateToken, async (req, res) => {
    if (!req.user.guilds.includes(req.params.guildId)) {
        return res.status(403).json({ error: 'Access denied' });
    }
    
    try {
        const guild = await Guild.findOne({ guildId: req.params.guildId });
        res.json(guild);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.patch('/api/guilds/:guildId', authenticateToken, async (req, res) => {
    if (!req.user.guilds.includes(req.params.guildId)) {
        return res.status(403).json({ error: 'Access denied' });
    }
    
    try {
        const guild = await Guild.findOneAndUpdate(
            { guildId: req.params.guildId },
            { $set: req.body },
            { new: true }
        );
        res.json(guild);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.get('/api/guilds/:guildId/macros', authenticateToken, async (req, res) => {
    if (!req.user.guilds.includes(req.params.guildId)) {
        return res.status(403).json({ error: 'Access denied' });
    }
    
    try {
        const guild = await Guild.findOne({ guildId: req.params.guildId });
        res.json(guild.macros || []);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/guilds/:guildId/macros', authenticateToken, async (req, res) => {
    if (!req.user.guilds.includes(req.params.guildId)) {
        return res.status(403).json({ error: 'Access denied' });
    }
    
    try {
        const guild = await Guild.findOne({ guildId: req.params.guildId });
        guild.macros.push(req.body);
        await guild.save();
        res.json(guild.macros);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/guilds/:guildId/macros/:macroId/send', authenticateToken, async (req, res) => {
    if (!req.user.guilds.includes(req.params.guildId)) {
        return res.status(403).json({ error: 'Access denied' });
    }
    
    const { channelId } = req.body;
    
    try {
        const guild = await Guild.findOne({ guildId: req.params.guildId });
        const macro = guild.macros.id(req.params.macroId);
        
        if (!macro) return res.status(404).json({ error: 'Macro not found' });
        
        await mongoose.connection.collection('pending_actions').insertOne({
            type: 'send_macro',
            guildId: req.params.guildId,
            channelId,
            macro: macro.toObject(),
            createdAt: new Date()
        });
        
        res.json({ success: true, message: 'Macro queued for delivery' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/guilds/:guildId/ticket-panels', authenticateToken, async (req, res) => {
    if (!req.user.guilds.includes(req.params.guildId)) {
        return res.status(403).json({ error: 'Access denied' });
    }
    
    const { channelId, title, description, color } = req.body;
    
    try {
        await mongoose.connection.collection('pending_actions').insertOne({
            type: 'create_ticket_panel',
            guildId: req.params.guildId,
            channelId,
            config: { title, description, color },
            createdAt: new Date()
        });
        
        res.json({ success: true, message: 'Ticket panel queued' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.get('/api/guilds/:guildId/stats', authenticateToken, async (req, res) => {
    if (!req.user.guilds.includes(req.params.guildId)) {
        return res.status(403).json({ error: 'Access denied' });
    }
    
    try {
        const Ticket = require('../../discord-bot/src/models/Ticket');
        const Vouch = require('../../discord-bot/src/models/Vouch');
        
        const stats = await Promise.all([
            Ticket.countDocuments({ guildId: req.params.guildId, status: 'open' }),
            Ticket.countDocuments({ guildId: req.params.guildId, status: 'closed' }),
            Ticket.countDocuments({ guildId: req.params.guildId, status: 'paid' }),
            Vouch.countDocuments({ guildId: req.params.guildId, status: 'completed' })
        ]);
        
        res.json({
            openTickets: stats[0],
            closedTickets: stats[1],
            paidTickets: stats[2],
            totalVouches: stats[3]
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
    console.log(`🚀 Web Panel API running on port ${PORT}`);
    
    mongoose.connect(process.env.MONGODB_URI)
        .then(() => console.log('✅ Connected to MongoDB'))
        .catch(err => console.error('❌ MongoDB Error:', err));
});