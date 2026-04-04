const roomService = require('../services/room.service');

const createRoom = async (req, res, next) => {
  try {
    const room = await roomService.createRoom(req.params.hotelId, req.body);
    res.status(201).json({ success: true, data: room });
  } catch (err) { next(err); }
};

const updateRoom = async (req, res, next) => {
  try {
    const room = await roomService.updateRoom(req.params.id, req.body);
    res.json({ success: true, data: room });
  } catch (err) { next(err); }
};

const deleteRoom = async (req, res, next) => {
  try {
    await roomService.deleteRoom(req.params.id);
    res.json({ success: true, message: 'Room deleted' });
  } catch (err) { next(err); }
};

const updateInventory = async (req, res, next) => {
  try {
    const room = await roomService.updateInventory(req.params.id, req.body.inventory);
    res.json({ success: true, data: room });
  } catch (err) { next(err); }
};

const getRoomsByHotel = async (req, res, next) => {
  try {
    const rooms = await roomService.getRoomsByHotel(req.params.hotelId);
    res.json({ success: true, data: rooms });
  } catch (err) { next(err); }
};

module.exports = { createRoom, updateRoom, deleteRoom, updateInventory, getRoomsByHotel };
