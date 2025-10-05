import React from "react";
import { useContext } from "react";
import { AdminContext } from "../../context/AdminContext";
import { useEffect } from "react";
import { AppContext } from "../../context/AppContext";
import { assets } from "../../assets/assets.js";

const AllApointments = () => {
  const { aToken, appointments, getAllAppointments, cancelAppointment } =
    useContext(AdminContext);
  const { calculateAge, slotDateFormat, currency } = useContext(AppContext);

  useEffect(() => {
    if (aToken) {
      getAllAppointments();
    }
  }, [aToken]);

  return (
    <div className="w-full max-w-6xl mx-auto mt-6">
      <p className="mb-3 text-lg font-semibold">All Appointments</p>

      <div className="bg-white border rounded-lg shadow-sm text-sm overflow-y-auto max-h-[80vh]">
        {/* Header */}
        <div className="hidden sm:grid grid-cols-[0.5fr_2.5fr_1fr_2.5fr_2.5fr_1fr_1fr] py-3 px-6 border-b bg-gray-50 font-medium text-gray-700">
          <p>#</p>
          <p>Patient</p>
          <p>Age</p>
          <p>Date &amp; Time</p>
          <p>Doctor</p>
          <p>Fees</p>
          <p>Actions</p>
        </div>

        {/* Body */}
        {appointments.map((item, index) => (
          <div
            key={index}
            className="flex flex-wrap sm:grid sm:grid-cols-[0.5fr_2.5fr_1fr_2.5fr_2.5fr_1fr_1fr] items-center py-3 px-6 border-b text-gray-600 hover:bg-gray-50 transition"
          >
            <p className="max-sm:hidden">{index + 1}</p>

            <div className="flex items-center gap-3">
              <img
                src={item.userData.image}
                alt={item.userData.name}
                className="w-8 h-8 rounded-full object-cover"
              />
              <p className="font-medium text-gray-800">{item.userData.name}</p>
            </div>

            <p className="max-sm:hidden">
              {calculateAge(item.userData.dob) || "-"}
            </p>
            <p>
              {slotDateFormat(item.slotDate)}, {item.slotTime}
            </p>
            {/* <p>{item.doctor || "-"}</p> */}
            <div className="flex items-center gap-3">
              <img
                src={item.docData.image}
                alt={item.docData.name}
                className="w-8 h-8 rounded-full object-cover"
              />
              <p className="font-medium text-gray-800">{item.docData.name}</p>
            </div>
            <p>
              {currency}
              {item.amount}
            </p>
            {item.cancelled ? (
              <p className="text-red-400 text-xs font-medium">Cancelled</p>
            ) : item.isCompleted ? (
              <p className="text-green-500 text-xs font-medium">Completed</p>
            ) : (
              <img
                onClick={() => cancelAppointment(item._id)}
                className="w-10 cursor-pointer"
                src={assets.cancel_icon}
              />
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default AllApointments;
