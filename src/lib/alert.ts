import Swal from "sweetalert2";

export const alertSuccess = async (message: string) => {
  return Swal.fire({
    icon: "success",
    title: "Success",
    text: message,
    showConfirmButton: false,
    timer: 1500,
  });
};
export const alertError = async (message: string) => {
  return Swal.fire({
    icon: "error",
    title: "Error",
    text: message,
    showConfirmButton: false,
    timer: 1500,
  });
};

export const alertConfirm = async (message: string) => {
  const result = await Swal.fire({
    title: "Are you sure?",
    text: message,
    icon: "question",
    showCancelButton: true,
    confirmButtonColor: "#d33",
    cancelButtonColor: "#3085d6",
    confirmButtonText: "Yes",
  });
  return result.isConfirmed;
};
