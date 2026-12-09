import {Equipment, LoanRequest } from "@/lib/types";
import styles from "./styles.module.css"

interface EquipmentTableProps {
    equipment: Equipment[];
    loans: LoanRequest[];
}

export function EquipmentTable({ equipment, loans}: EquipmentTableProps) 
{

    // How many units of one items are currently out
    function checkedOut(equipmentId: number): number 
    {
        let total = 0;
        for (const loan of loans) {
            if (loan.equipment_id === equipmentId) {
                total += loan.quantity
            }
        }
        return total;
    }

    return (
        <table className={styles.equipment_table}>
            <thead>
                <tr><th>Item</th><th>Category</th><th>Description</th><th className={styles.center}>Total</th><th>Available now</th></tr>
            </thead>
            <tbody>
                {
                    equipment.map( item => (
                        <tr key={item.id}>
                            <td>{item.name}</td>
                            <td>{item.category}</td>
                            <td>{item.description}</td>
                            <td className={styles.center}>{item.total_quantity}</td>
                            <td className={styles.center}>{item.total_quantity - checkedOut(item.id)}</td>
                        </tr>
                    ))
                }
            </tbody>
        </table>
    );
}