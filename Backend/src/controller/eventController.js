const express = require('express');
const eventModel = require('../model/eventModel');

exports.getAllEvents = async(req, res) => {
    try{
    const events = await eventModel.find({});
    res.json(events);
    }catch(error){
        res.json({
            message: "event not found"
        })
    };
};

exports.getEventById = async(req, res) => {
    try{
     const event = await eventModel.findById(req.params.id);

     if(!event){
        res.status(403).json({
            message: "event not avaliable"
        })
     };

      res.json(event);
    }catch(error){
   res.json(500).json({
    message: "event not found"
   });
    };
};

exports.createEvent = async(req, res) => {
    try{
    const {title, description, location, date, totalSeats, availableSeats, ticketPrize, imageUrl} = req.body;

    const event = await eventModel.create({
        title,
        description,
        location,
        date,
         totalSeats,
         availableSeats,
        ticketPrize,
        imageUrl
    });

    res.status(200).json({
        message: "event created successfully",
        savedEvent
    });
}catch(error){
    res.json({
        message: "event not found"
    })
};
};

exports.updateEvent = async(req, res) => {
    try{
    const {title, description, location, date, totalSeats, availableSeats, ticketPrize, imageUrl} = req.body;

    const event = await eventModel.findByIdAndUpdate(req.params.id, {
        title, description, location, date, totalSeats, availableSeats, ticketPrize, imageUrl
    });

    if(!event){
        res.json({
            message: "Event Not found"
        })
    };

    res.json({
        message: "updated successfully",
        event
    })
    } catch(error){
       res.json({
        message: 'update error'
       })
    };

};

exports.deleteEvent = async(req, res) => {
    try{
        const event = await eventModel.findByIdAndDelete(req.params.id);
        res.json(event);

        if(!event){
            res.json({
                message: "event not available"
            });
        };
    } catch(error){
        res.json({
            message: "delete error"
        });
    };
};