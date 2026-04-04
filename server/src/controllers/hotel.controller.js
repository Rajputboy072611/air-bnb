const hotelService = require('../services/hotel.service');

const getAllHotels = async (req, res, next) => {
  try {
    const { search, city, country } = req.query;
    const hotels = await hotelService.getAllHotels({ search, city, country });
    res.json({ success: true, data: hotels });
  } catch (err) { next(err); }
};

const getHotelById = async (req, res, next) => {
  try {
    const hotel = await hotelService.getHotelById(req.params.id);
    res.json({ success: true, data: hotel });
  } catch (err) { next(err); }
};

const createHotel = async (req, res, next) => {
  try {
    const hotel = await hotelService.createHotel(req.body);
    res.status(201).json({ success: true, data: hotel });
  } catch (err) { next(err); }
};

const updateHotel = async (req, res, next) => {
  try {
    const hotel = await hotelService.updateHotel(req.params.id, req.body);
    res.json({ success: true, data: hotel });
  } catch (err) { next(err); }
};

const deleteHotel = async (req, res, next) => {
  try {
    await hotelService.deleteHotel(req.params.id);
    res.json({ success: true, message: 'Hotel deleted' });
  } catch (err) { next(err); }
};

const activateHotel = async (req, res, next) => {
  try {
    const hotel = await hotelService.activateHotel(req.params.id);
    res.json({ success: true, data: hotel });
  } catch (err) { next(err); }
};

const adminGetAllHotels = async (req, res, next) => {
  try {
    const hotels = await hotelService.adminGetAllHotels();
    res.json({ success: true, data: hotels });
  } catch (err) { next(err); }
};

module.exports = { getAllHotels, getHotelById, createHotel, updateHotel, deleteHotel, activateHotel, adminGetAllHotels };
