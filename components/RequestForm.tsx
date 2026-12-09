'use client'

import { useState } from 'react';
import Link from 'next/link';
import { createRequest } from './actions';
import { Equipment, LoanRequestInput } from '@/lib/types';
import styles from './styles.module.css';

interface RequestFormProps {
    equipment: Equipment[];
}

const departments = ["Business", "Engineering Technology", "Liberal Arts", "Media Studies", "Nursing", "Student Services", "Athletics", "Other"];

export function RequestForm({ equipment }: RequestFormProps) {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [department, setDepartment] = useState("");
    const [equipmentId, setEquipmentId] = useState("");
    const [quantity, setQuantity] = useState("1");
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");
    const [purpose, setPurpose] = useState("");
    const [errors, setErrors] = useState<string[]>([]);
    const [trackingCode, setTrackingCode] = useState("");

    async function handleSubmit() {

        let form_errors: string[] = [];

        const today = new Date().toLocaleDateString("en-CA");

        // The item that was picked
        const item = equipment.find(eq => eq.id === Number(equipmentId) );

        // Name required
        if (name.trim() === "") {
            form_errors.push("Name is required");
        }

        // Email must look like an email
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            form_errors.push("Please enter a valid email address.");
        }

        // Department must be picked
        if (department === "") {
            form_errors.push("Please select a department.");
        }

        // Equipment must be picked
        if (!item) {
            form_errors.push("Please select an item.");
        }

        // Quantity must be a whole number from 1 to how many the depot owns
        const qty = Number(quantity);
        if (!Number.isInteger(qty) || qty < 1) {
            form_errors.push("Quantity must be at least 1.");
        } else if (item && qty > item.total_quantity) {
            form_errors.push(`Only ${item.total_quantity} of this item exist.`);
        }

        // Start date can't be in the past
        if (startDate === "") {
            form_errors.push("Please pick a start date.");
        } else if (startDate < today) {
            form_errors.push("Start date can't be in the past.");
        }

        // End date can't be before the start date
        if (endDate === "") {
            form_errors.push("Please pick a return date.");
        } else if (startDate !== "" && endDate < startDate) {
            form_errors.push("Return date can't be before the start date.");
        }

        // Purpose must be at least 5 characters
        if (purpose.trim().length < 5) {
            form_errors.push("Please describe what the equipment is for (at least 5 characters.)")
        }

        if (form_errors.length == 0) {
            const request: LoanRequestInput = {
                requester_name: name.trim(),
                requester_email: email.trim(),
                department: department,
                equipment_id: Number(equipmentId),
                quantity: qty,
                purpose: purpose.trim(),
                start_date: startDate,
                end_date: endDate
            };

            const code = await createRequest(request);

            setTrackingCode(code);
            setName("");
            setEmail("");
            setDepartment("");
            setEquipmentId("");
            setQuantity("1");
            setStartDate("");
            setEndDate("");
            setPurpose("");
            setErrors(form_errors);
        } else {
            setErrors(form_errors);
        }
    }

    let validationErrors = null;

    if (errors.length > 0) {
        validationErrors = (
            <ul>
                {errors.map(error => 
                    <li key={error}>{error}</li>
                )}
            </ul>
        )
    }

    let successMessage = null;
    if (trackingCode !== "") {
        successMessage = (
            <p>
                Request submitted! Your tracking code is <strong>{trackingCode}</strong>. <br />
                Save it to <Link href={`/track/${trackingCode}`}>check your request status</Link>.
            </p>
        )
    }

    return (
        <div>
            {successMessage}
                  <form onSubmit={ (e) => { e.preventDefault(); handleSubmit(); } }>
        <div className={styles.form_row}>
          <label htmlFor="name">Your name:</label>
          <input id="name" type="text" value={name}
                 onChange={ (e) => setName(e.target.value) } />
        </div>

        <div className={styles.form_row}>
          <label htmlFor="email">Email:</label>
          <input id="email" type="text" value={email}
                 onChange={ (e) => setEmail(e.target.value) } />
        </div>

        <div className={styles.form_row}>
          <label htmlFor="department">Department:</label>
          <select id="department" value={department}
                  onChange={ (e) => setDepartment(e.target.value) }>
            <option value="">-- Select --</option>
            {departments.map( dept => <option key={dept} value={dept}>{dept}</option> )}
          </select>
        </div>

        <div className={styles.form_row}>
          <label htmlFor="equipment">Item:</label>
          <select id="equipment" value={equipmentId}
                  onChange={ (e) => setEquipmentId(e.target.value) }>
            <option value="">-- Select --</option>
            {equipment.map( item =>
              <option key={item.id} value={item.id}>{item.name} ({item.total_quantity} total)</option>
            )}
          </select>
        </div>

        <div className={styles.form_row}>
          <label htmlFor="quantity">Quantity:</label>
          <input id="quantity" type="number" value={quantity}
                 onChange={ (e) => setQuantity(e.target.value) } />
        </div>

        <div className={styles.form_row}>
          <label htmlFor="start_date">Start date:</label>
          <input id="start_date" type="date" value={startDate}
                 onChange={ (e) => setStartDate(e.target.value) } />
        </div>

        <div className={styles.form_row}>
          <label htmlFor="end_date">Return date:</label>
          <input id="end_date" type="date" value={endDate}
                 onChange={ (e) => setEndDate(e.target.value) } />
        </div>

        <div className={styles.form_row}>
          <label htmlFor="purpose">What is it for?</label>
          <textarea id="purpose" rows={3} value={purpose}
                    onChange={ (e) => setPurpose(e.target.value) } />
        </div>

        <div className={styles.form_row}>
          <span></span>
          <input type="submit" value="Submit request" />
        </div>
      </form>
            {validationErrors}
        </div>
    )
}