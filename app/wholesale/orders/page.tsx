"use client"
import Table from "@/components/globals/Table";
import WholeSaleSidebar from "@/components/wholesale/WholeSaleSideBar";
import { orders_colomn } from "@/helpers/tableColumn";
import { getMyWholesaleOrder } from "@/store/actions/admin/order";
import { AppDispatch } from "@/store/store";
import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";

function Orders() {

  const [data, setData] = useState<any>([]);
  const [apiHit, setApiHit] = useState(false);
  const dispatch = useDispatch<AppDispatch>();


  const getOrders = async () => {
    try {
      const res = await dispatch(getMyWholesaleOrder({})).unwrap();
      if (res.success) setData(res.data.result);
    } catch (error) {
      console.error("Failed to load orders:", error);
    } finally {
      setApiHit(true);
    }
  };

  useEffect(() => {
    getOrders()
  }, [])

  const orders = [
    { id: "#1023", customer: "John Doe", total: "$500", status: "Completed", color: "text-green-600" },
    { id: "#1024", customer: "Jane Smith", total: "$1,200", status: "Pending", color: "text-yellow-600" },
    { id: "#1025", customer: "Mark Taylor", total: "$2,500", status: "Shipped", color: "text-blue-600" },
  ];

  return (
    <div className="text-kayhan-ink">
      <div>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">My orders</h1>
        <p className="mt-1 text-sm text-gray-600">Track your wholesale orders, shipping and invoices.</p>

        <div className="mt-6 overflow-hidden rounded-2xl bg-white ring-1 ring-kayhan-line">
          <div className="w-full overflow-x-auto">
            <Table
              apiHit={apiHit}
              columns={orders_colomn()}
              tableData={data}
            />
          </div>
        </div>

      </div>
    </div>
  );
}

export default Orders;
